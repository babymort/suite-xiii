// GUSTAVE : l'installateur Windows en .exe. Une fenêtre autour du même script que Installer-GUSTAVE.cmd, rangé dans le programme.
// Construit par .github/workflows/gustave.yml avec le compilateur livré dans Windows : aucune dépendance, aucun droit d'administrateur.
//   /silencieux : sans fenêtre, pour les essais. Code de sortie 0 si GUSTAVE est installé.
// Application développée par Matthieu Lamotte.
using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Reflection;
using System.Text;
using System.Threading;
using System.Windows.Forms;

[assembly: AssemblyTitle("Installer GUSTAVE")]
[assembly: AssemblyProduct("GUSTAVE")]
[assembly: AssemblyCompany("Matthieu Lamotte")]
[assembly: AssemblyDescription("Installe GUSTAVE, ton assistant sur ce PC")]
[assembly: AssemblyVersion("1.0.0.0")]

class Installeur : Form
{
    static readonly Color Fond = Color.FromArgb(11, 11, 13), Texte = Color.FromArgb(242, 238, 232), Second = Color.FromArgb(168, 161, 152), Ambre = Color.FromArgb(240, 179, 120);
    readonly Label titre = new Label(), dit = new Label(), detail = new Label();
    readonly Button agir = new Button();
    readonly Panel rail = new Panel(), barre = new Panel();
    Process enCours; bool fini, rate; string dernier = "";

    static byte[] Ressource(string n)
    {
        using (Stream s = Assembly.GetExecutingAssembly().GetManifestResourceStream(n)) { byte[] b = new byte[s.Length]; s.Read(b, 0, b.Length); return b; }
    }

    static Process Lancer(bool silence, Action<string> ligne)
    {
        string d = Path.Combine(Path.GetTempPath(), "GUSTAVE-" + Guid.NewGuid().ToString("N")); Directory.CreateDirectory(d);
        string f = Path.Combine(d, "installer.ps1"), script = new UTF8Encoding(false).GetString(Ressource("installer.ps1"));
        File.WriteAllText(f, "$ErrorActionPreference='Stop'; [Console]::OutputEncoding=[Text.Encoding]::UTF8\r\ntry {\r\n" + script + "\r\n} catch { Write-Host ('ECHEC ' + $_.Exception.Message); exit 1 }\r\n", new UTF8Encoding(true));
        ProcessStartInfo i = new ProcessStartInfo(Path.Combine(Environment.SystemDirectory, @"WindowsPowerShell\v1.0\powershell.exe"), "-NoProfile -ExecutionPolicy Bypass -File \"" + f + "\"");
        i.UseShellExecute = false; i.CreateNoWindow = true; i.RedirectStandardOutput = true; i.StandardOutputEncoding = Encoding.UTF8;
        i.EnvironmentVariables.Remove("PSModulePath");          // lancé depuis PowerShell 7, Windows PowerShell chercherait ses commandes au mauvais endroit
        if (silence) i.EnvironmentVariables["GUSTAVE_SILENCE"] = "1";
        Process p = new Process(); p.StartInfo = i; p.EnableRaisingEvents = true;
        p.OutputDataReceived += delegate(object o, DataReceivedEventArgs e) { if (e.Data != null) ligne(e.Data); };
        p.Exited += delegate { try { Directory.Delete(d, true); } catch (IOException) { } catch (UnauthorizedAccessException) { } };
        p.Start(); p.BeginOutputReadLine(); return p;
    }

    [STAThread]
    static int Main(string[] a)
    {
        if (Array.IndexOf(a, "/silencieux") >= 0)
        {
            StringBuilder t = new StringBuilder(); Process p = Lancer(true, delegate(string l) { lock (t) t.AppendLine(l); }); p.WaitForExit();
            string j = Environment.GetEnvironmentVariable("GUSTAVE_JOURNAL"); if (!string.IsNullOrEmpty(j)) File.WriteAllText(j, t.ToString(), Encoding.UTF8);
            return p.ExitCode;
        }
        Application.EnableVisualStyles(); Application.SetCompatibleTextRenderingDefault(false); Application.Run(new Installeur()); return 0;
    }

    Installeur()
    {
        AutoScaleDimensions = new SizeF(96, 96); AutoScaleMode = AutoScaleMode.Dpi;
        Text = "Installer GUSTAVE"; ClientSize = new Size(480, 408); BackColor = Fond; ForeColor = Texte; Font = new Font("Segoe UI", 10F);
        FormBorderStyle = FormBorderStyle.FixedSingle; MaximizeBox = false; StartPosition = FormStartPosition.CenterScreen;
        Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        PictureBox logo = new PictureBox(); logo.SetBounds(25, 38, 72, 72); logo.SizeMode = PictureBoxSizeMode.Zoom; logo.Image = Image.FromStream(new MemoryStream(Ressource("icone.png")));
        titre.SetBounds(38, 132, 404, 40); titre.Font = new Font("Segoe UI", 19F); titre.Text = "GUSTAVE, sur ce PC";
        dit.SetBounds(40, 180, 400, 76); dit.ForeColor = Second; dit.Text = "Il répond ici, sans abonnement, et demande ton accord avant de changer quelque chose. Il faut 4 Go libres et une connexion. Aucun droit d'administrateur.";
        rail.SetBounds(40, 272, 400, 4); rail.BackColor = Color.FromArgb(38, 36, 34); rail.Visible = false; barre.SetBounds(0, 0, 0, 4); barre.BackColor = Ambre; rail.Controls.Add(barre);
        detail.SetBounds(40, 288, 400, 44); detail.ForeColor = Second; detail.AccessibleName = "Avancement";
        agir.SetBounds(40, 344, 400, 40); agir.Text = "Installer"; agir.FlatStyle = FlatStyle.Flat; agir.FlatAppearance.BorderSize = 0; agir.BackColor = Ambre; agir.ForeColor = Color.FromArgb(20, 16, 12); agir.Font = new Font("Segoe UI Semibold", 10.5F); agir.Cursor = Cursors.Hand;
        agir.Click += delegate { if (fini) Close(); else Commencer(); };
        Controls.AddRange(new Control[] { logo, titre, dit, rail, detail, agir }); AcceptButton = agir;
        FormClosing += delegate(object o, FormClosingEventArgs e)
        {
            if (enCours == null || enCours.HasExited) return;
            e.Cancel = MessageBox.Show(this, "L'installation n'est pas finie. L'arrêter ?", "GUSTAVE", MessageBoxButtons.YesNo, MessageBoxIcon.Question) != DialogResult.Yes;
            if (!e.Cancel) try { enCours.Kill(); } catch (InvalidOperationException) { }
        };
    }

    void Commencer()
    {
        rate = false; dernier = ""; agir.Enabled = false; agir.Text = "Installation…"; rail.Visible = true; Avancer(4); detail.Text = "Préparation";
        enCours = Lancer(false, delegate(string l) { try { BeginInvoke((Action)delegate { Lire(l); }); } catch (InvalidOperationException) { } });
        enCours.Exited += delegate { Thread.Sleep(200); try { BeginInvoke((Action)Finir); } catch (InvalidOperationException) { } };
    }

    void Avancer(int part) { barre.Width = rail.Width * part / 100; }

    void Lire(string l)
    {
        l = l.Trim(); if (l.Length == 0) return;
        if (l.StartsWith("ECHEC ")) { rate = true; dernier = l.Substring(6); return; }
        if (l.Length > 3 && l[1] == '/' && l[2] == '4') { int n = l[0] - '0'; Avancer(n * 25 - 10); detail.Text = l.Substring(3).Trim(); }
    }

    void Finir()
    {
        fini = !rate && enCours.ExitCode == 0; agir.Enabled = true; Avancer(fini ? 100 : 0);
        if (fini) { titre.Text = "C'est installé"; dit.Text = "GUSTAVE s'ouvre. La première fois, il télécharge son modèle et mesure la puissance de ce PC pour choisir le bon."; detail.Text = "Son icône est sur le Bureau et dans le menu Démarrer."; agir.Text = "Fermer"; }
        else { titre.Text = "L'installation s'est arrêtée"; dit.Text = dernier.Length > 0 ? char.ToUpper(dernier[0]) + dernier.Substring(1) : "Windows a interrompu le script d'installation."; detail.Text = "Rien n'est perdu : ce qui est déjà téléchargé reste."; agir.Text = "Réessayer"; }
        agir.Focus();
    }
}
