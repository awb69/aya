package io.github.awb69.aya;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // Après super.onCreate : le thème sans barre de titre est alors en place
        EdgeToEdge.enable(this);
    }
}
