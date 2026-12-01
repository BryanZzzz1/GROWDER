package io.ionic.starter;

import android.os.Bundle;
import android.view.View;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
  @Override
  public void onStart() {
    super.onStart();
    // Sin el efecto de estiramiento / brillo al llegar al borde del scroll
    if (getBridge() != null && getBridge().getWebView() != null) {
      getBridge().getWebView().setOverScrollMode(View.OVER_SCROLL_NEVER);
    }
  }
}
