"""Verify the built native bridge and its shared lighting switch after rebuilding."""
from pathlib import Path
import re
s = Path("build/source/build/actors/src/web.rs").read_text()
assert re.search(r'pub extern "C" fn outage\(_time:f32\)->f32\s*\{\s*0\.0\s*\}', s)
assert "let dim=outage(s.clock);" in s
assert "(1.-outage(time))*live" in s
assert "api.outage(t)" in Path("build/west.js").read_text()
assert "outage(F(1))" in Path("build/bindings.h").read_text()
assert "time%32." not in s[s.index("fn outage("):s.index("fn lamp_power(")]
print("Native player light, individual lamps and actor effects use the steady supply.")
