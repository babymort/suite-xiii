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
using System.Text.RegularExpressions;
using System.Threading;
using System.Windows.Forms;
using Microsoft.Win32;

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
    readonly Panel rail = new Panel(), barre = new Panel(), choix = new Panel();
    readonly TextBox ouBase = new TextBox(), ouModeles = new TextBox(); readonly Label place = new Label(); string modelesAvant = "";
    Process enCours; bool fini, rate; string dernier = "";

    static byte[] Ressource(string n)
    {
        using (Stream s = Assembly.GetExecutingAssembly().GetManifestResourceStream(n)) { byte[] b = new byte[s.Length]; s.Read(b, 0, b.Length); return b; }
    }

    static string Chez(string v) { return Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.UserProfile), v); }

    // Là où GUSTAVE est déjà, sinon le dossier personnel.
    static string BaseActuelle()
    {
        try { using (RegistryKey k = Registry.CurrentUser.OpenSubKey(@"Software\Microsoft\Windows\CurrentVersion\Uninstall\GUSTAVE")) { string d = k == null ? null : k.GetValue("InstallLocation") as string; if (!string.IsNullOrEmpty(d) && File.Exists(Path.Combine(d, "lanceur.py"))) return d.TrimEnd('\\'); } } catch (Exception) { }
        return Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "GUSTAVE");
    }

    static string ModelesActuels()
    {
        try
        {
            Match m = Regex.Match(File.ReadAllText(Chez(@".config\xiii\gustave.json"), Encoding.UTF8), "\"dossiers\"\\s*:\\s*\\{[^}]*\"modeles\"\\s*:\\s*\"((?:[^\"\\\\]|\\\\.)*)\"");
            if (m.Success) { string d = Regex.Unescape(m.Groups[1].Value).Replace('/', '\\'); return d.EndsWith(@"\Textes") ? d.Substring(0, d.Length - 7) : d; }
        }
        catch (Exception) { }
        return Chez(@".local\share\xiii\gustave\modeles");
    }

    static string Libre(string d)
    {
        try { return d.Length > 1 && d[1] == ':' ? d.Substring(0, 2) + " " + (new DriveInfo(d.Substring(0, 1)).AvailableFreeSpace / 1000000000) + " Go libres" : ""; } catch (Exception) { return ""; }
    }

    static Process Lancer(bool silence, string ici, string modeles, Action<string> ligne)
    {
        string d = Path.Combine(Path.GetTempPath(), "GUSTAVE-" + Guid.NewGuid().ToString("N")); Directory.CreateDirectory(d);
        string f = Path.Combine(d, "installer.ps1"), script = new UTF8Encoding(false).GetString(Ressource("installer.ps1"));
        File.WriteAllText(f, "$ErrorActionPreference='Stop'; [Console]::OutputEncoding=[Text.Encoding]::UTF8\r\ntry {\r\n" + script + "\r\n} catch { Write-Host ('ECHEC ' + $_.Exception.Message); exit 1 }\r\n", new UTF8Encoding(true));
        ProcessStartInfo i = new ProcessStartInfo(Path.Combine(Environment.SystemDirectory, @"WindowsPowerShell\v1.0\powershell.exe"), "-NoProfile -ExecutionPolicy Bypass -File \"" + f + "\"");
        i.UseShellExecute = false; i.CreateNoWindow = true; i.RedirectStandardOutput = true; i.StandardOutputEncoding = Encoding.UTF8;
        i.EnvironmentVariables.Remove("PSModulePath");          // lancé depuis PowerShell 7, Windows PowerShell chercherait ses commandes au mauvais endroit
        if (silence) i.EnvironmentVariables["GUSTAVE_SILENCE"] = "1";
        if (ici != null) i.EnvironmentVariables["GUSTAVE_BASE"] = ici;
        if (modeles != null) i.EnvironmentVariables["GUSTAVE_MODELES"] = modeles;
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
            StringBuilder t = new StringBuilder(); Process p = Lancer(true, null, null, delegate(string l) { lock (t) t.AppendLine(l); }); p.WaitForExit();
            string j = Environment.GetEnvironmentVariable("GUSTAVE_JOURNAL"); if (!string.IsNullOrEmpty(j)) File.WriteAllText(j, t.ToString(), Encoding.UTF8);
            return p.ExitCode;
        }
        Application.EnableVisualStyles(); Application.SetCompatibleTextRenderingDefault(false); Application.Run(new Installeur()); return 0;
    }

    Installeur()
    {
        AutoScaleDimensions = new SizeF(96, 96); AutoScaleMode = AutoScaleMode.Dpi;
        Text = "Installer GUSTAVE"; ClientSize = new Size(520, 560); BackColor = Fond; ForeColor = Texte; Font = new Font("Segoe UI", 10F);
        FormBorderStyle = FormBorderStyle.FixedSingle; MaximizeBox = false; StartPosition = FormStartPosition.CenterScreen;
        Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        PictureBox logo = new PictureBox(); logo.SetBounds(25, 38, 72, 72); logo.SizeMode = PictureBoxSizeMode.Zoom; logo.Image = Image.FromStream(new MemoryStream(Ressource("icone.png")));
        titre.SetBounds(38, 128, 444, 40); titre.Font = new Font("Segoe UI", 19F); titre.Text = "GUSTAVE, sur ce PC";
        dit.SetBounds(40, 176, 440, 60); dit.ForeColor = Second; dit.Text = "Il répond ici, sans abonnement, et demande ton accord avant de changer quelque chose. Il faut une connexion, pas de droits d'administrateur.";
        rail.SetBounds(40, 272, 440, 4); rail.BackColor = Color.FromArgb(38, 36, 34); rail.Visible = false; barre.SetBounds(0, 0, 0, 4); barre.BackColor = Ambre; rail.Controls.Add(barre);
        detail.SetBounds(40, 288, 440, 60); detail.ForeColor = Second; detail.AccessibleName = "Avancement";
        agir.SetBounds(40, 492, 440, 40); agir.Text = "Installer"; agir.FlatStyle = FlatStyle.Flat; agir.FlatAppearance.BorderSize = 0; agir.BackColor = Ambre; agir.ForeColor = Color.FromArgb(20, 16, 12); agir.Font = new Font("Segoe UI Semibold", 10.5F); agir.Cursor = Cursors.Hand;
        agir.Click += delegate { if (fini) Close(); else Commencer(); };
        choix.SetBounds(40, 248, 440, 228);
        Champ(0, "Dossier de GUSTAVE", ouBase, "Le programme, environ 1 Go", "GUSTAVE"); Champ(96, "Dossier des modèles d'IA", ouModeles, "De 1 à 25 Go par modèle : mets-les sur ton plus gros disque", "IA");
        place.SetBounds(0, 196, 440, 24); place.ForeColor = Second; choix.Controls.Add(place);
        ouBase.Text = BaseActuelle(); ouModeles.Text = modelesAvant = ModelesActuels(); EventHandler dire = delegate { string a = Libre(ouBase.Text), b = Libre(ouModeles.Text); place.Text = a == b ? a : a + ", " + b; }; ouBase.TextChanged += dire; ouModeles.TextChanged += dire; dire(null, null);
        Controls.AddRange(new Control[] { logo, titre, dit, choix, rail, detail, agir }); AcceptButton = agir; ActiveControl = agir;
        FormClosing += delegate(object o, FormClosingEventArgs e)
        {
            if (enCours == null || enCours.HasExited) return;
            e.Cancel = MessageBox.Show(this, "L'installation n'est pas finie. L'arrêter ?", "GUSTAVE", MessageBoxButtons.YesNo, MessageBoxIcon.Question) != DialogResult.Yes;
            if (!e.Cancel) try { enCours.Kill(); } catch (InvalidOperationException) { }
        };
    }

    void Champ(int haut, string nom, TextBox t, string aide, string sous)
    {
        Label l = new Label(); l.SetBounds(0, haut, 440, 22); l.Text = nom; Label a = new Label(); a.SetBounds(0, haut + 22, 440, 22); a.Text = aide; a.ForeColor = Second;
        t.SetBounds(0, haut + 50, 324, 28); t.BackColor = Color.FromArgb(26, 25, 24); t.ForeColor = Texte; t.BorderStyle = BorderStyle.FixedSingle; t.AccessibleName = nom;
        Button b = new Button(); b.SetBounds(332, haut + 48, 108, 30); b.Text = "Parcourir"; b.AccessibleName = "Parcourir, " + nom; b.FlatStyle = FlatStyle.Flat; b.FlatAppearance.BorderColor = Color.FromArgb(70, 66, 62); b.BackColor = Fond; b.ForeColor = Texte; b.Cursor = Cursors.Hand;
        b.Click += delegate
        {
            using (FolderBrowserDialog d = new FolderBrowserDialog())
            {
                d.Description = nom; if (d.ShowDialog(this) != DialogResult.OK) return; string p = d.SelectedPath;
                bool deja = File.Exists(Path.Combine(p, "lanceur.py")) || string.Equals(Path.GetFileName(p), sous, StringComparison.OrdinalIgnoreCase); bool vide = true; try { vide = Directory.GetFileSystemEntries(p).Length == 0; } catch (Exception) { }
                t.Text = deja || (vide && p.Length > 3) ? p : Path.Combine(p, sous);          // jamais au milieu d'autres fichiers
            }
        };
        choix.Controls.AddRange(new Control[] { l, a, t, b });
    }

    void Commencer()
    {
        choix.Visible = false; rate = false; dernier = ""; agir.Enabled = false; agir.Text = "Installation…"; rail.Visible = true; Avancer(4); detail.Text = "Préparation";
        string m = ouModeles.Text.Trim(); enCours = Lancer(false, ouBase.Text.Trim().Length > 0 ? ouBase.Text.Trim() : BaseActuelle(), m.Length > 0 && m != modelesAvant ? m : null, delegate(string l) { try { BeginInvoke((Action)delegate { Lire(l); }); } catch (InvalidOperationException) { } });
        enCours.Exited += delegate { Thread.Sleep(200); try { BeginInvoke((Action)Finir); } catch (InvalidOperationException) { } };
    }

    void Avancer(int part) { barre.Width = rail.Width * part / 100; }

    void Lire(string l)
    {
        l = l.Trim(); if (l.Length == 0) return;
        if (l.StartsWith("ECHEC ")) { rate = true; dernier = l.Substring(6); return; }
        if (l.Length > 3 && l[1] == '/' && l[2] == '4') { int n = l[0] - '0'; Avancer(n * 25 - 10); detail.Text = l.Substring(3).Trim(); }
        else if (l.StartsWith("Modèles d'IA") || l.StartsWith("Ce dossier n'a pas pu")) detail.Text = l;
    }

    void Finir()
    {
        fini = !rate && enCours.ExitCode == 0; agir.Enabled = true; Avancer(fini ? 100 : 0);
        if (fini) { titre.Text = "C'est installé"; dit.Text = "GUSTAVE s'ouvre. La première fois, il télécharge son modèle et mesure la puissance de ce PC pour choisir le bon."; detail.Text = "Son icône est sur le Bureau et dans le menu Démarrer."; agir.Text = "Fermer"; }
        else { titre.Text = "L'installation s'est arrêtée"; dit.Text = dernier.Length > 0 ? char.ToUpper(dernier[0]) + dernier.Substring(1) : "Windows a interrompu le script d'installation."; detail.Text = "Rien n'est perdu : ce qui est déjà téléchargé reste."; agir.Text = "Réessayer"; choix.Visible = true; rail.Visible = false; detail.Text = ""; }
        agir.Focus();
    }
}
