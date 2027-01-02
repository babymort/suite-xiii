// GUSTAVE au téléphone : la tuile des réglages rapides. Un appui, et on lui parle. Application développée par Matthieu Lamotte.
package fr.xiii.gustave;

import android.app.PendingIntent;
import android.content.Intent;
import android.os.Build;
import android.service.quicksettings.*;

public class Tuile extends TileService {
    @Override public void onStartListening() { Tile t = getQsTile(); if (t == null) return; t.setState(Tile.STATE_INACTIVE); t.setLabel("Parler à GUSTAVE"); t.updateTile(); }
    @Override public void onClick() {
        Intent i = new Intent(Intent.ACTION_ASSIST, null, this, Fenetre.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        unlockAndRun(() -> { if (Build.VERSION.SDK_INT >= 34) startActivityAndCollapse(PendingIntent.getActivity(this, 7, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE)); else startActivityAndCollapse(i); });
    }
}
