# Verrou de fichier sous Windows, avec les noms de Linux (fcntl) qu'emploie le cerveau de GUSTAVE.
import msvcrt, time
LOCK_SH, LOCK_EX, LOCK_NB, LOCK_UN = 1, 2, 4, 8
LOIN = 0x7FFF0000                                     # un octet très loin du contenu : le fichier reste lisible pendant qu'il est verrouillé

def flock(f, mode):
    n = f if isinstance(f, int) else f.fileno(); import os
    ici = os.lseek(n, 0, os.SEEK_CUR)
    try:
        while True:
            os.lseek(n, LOIN, os.SEEK_SET)
            try: return msvcrt.locking(n, msvcrt.LK_UNLCK if mode & LOCK_UN else msvcrt.LK_NBLCK, 1)
            except OSError:
                if mode & LOCK_NB or mode & LOCK_UN: raise
                time.sleep(0.1)
    finally: os.lseek(n, ici, os.SEEK_SET)
