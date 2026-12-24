# Surveillance d'un fichier de réglages, sans GNOME : on regarde sa date toutes les deux secondes.
import os
from . import GLib

class FileMonitorFlags: NONE = 0

class _Suivi:
    def __init__(self, chemin): self.chemin, self.vu, self.rappels = chemin, self.date(), []; GLib.timeout_add(2000, self.regarder)
    def date(self):
        try: return os.stat(self.chemin).st_mtime_ns
        except OSError: return None
    def regarder(self):
        d = self.date()
        if d != self.vu:
            self.vu = d
            for f in self.rappels: f(self)
        return True
    def connect(self, _signal, f): self.rappels.append(f)

class File:
    def __init__(self, chemin): self.chemin = chemin
    @staticmethod
    def new_for_path(chemin): return File(chemin)
    def monitor_file(self, _options, _annuler): return _Suivi(self.chemin)
