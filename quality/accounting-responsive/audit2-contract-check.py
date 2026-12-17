"""Audit2 contract guard. Source checks, NOT Windows runtime certification."""
from pathlib import Path
import json, re
R=Path(__file__).resolve().parents[2]
c=json.loads((R/'docs/accounting-responsive/window-size-contract.json').read_text())
assert (c['minimumWidth'],c['minimumHeight'],c['preferredWidth'],c['preferredHeight'])==(640,560,1280,800)
if (R/'src-tauri').exists():
 w=json.loads((R/'src-tauri/tauri.conf.json').read_text())['app']['windows'][0]
 for key,target in [('minWidth','minimumWidth'),('minHeight','minimumHeight'),('width','preferredWidth'),('height','preferredHeight')]: assert w[key]==c[target]
 native=(R/'src-tauri/src/startup_layout.rs').read_text()
 assert '640.0_f64.min(client_w' in native and '560.0_f64.min(client_h' in native
 main=(R/'web/src/main.tsx').read_text();lib=(R/'src-tauri/src/lib.rs').read_text()
 assert 'fitNativeWindow' not in main and 'setFocus' not in main
 assert '.set_focus(' not in lib and 'from_secs(2)' not in lib
 shim=(R/'web/src/lib/fit-native-window.ts').read_text()
 assert not re.search(r'\b(await|invoke|import)\b',shim)
else:
 x=(R/'pc/src/GAcc.Desktop/Views/FormWindow.xaml').read_text()
 for k,v in [('Width',1280),('Height',800),('MinWidth',640),('MinHeight',560)]: assert re.search(r'\b'+k+'="'+str(v)+'"',x)
 cs=(R/'pc/src/GAcc.Desktop/Views/FormWindow.xaml.cs').read_text()
 assert 'SystemParameters.WorkArea' not in cs
 assert 'Loaded -= FitInitialWorkArea' in cs and 'GetDpiForWindow(hwnd)' in cs
 assert '0x0004 | 0x0010' in cs
print(json.dumps({'passed':True,'scope':'source-contract-not-native-runtime','contract':c},indent=2))
