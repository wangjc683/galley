"""Build the standalone panel: python plugins/ga_live/mac.py [/path/to/ffmpeg-9.1]"""
from pathlib import Path
import os
import shutil
import subprocess
import sys

PANEL = Path(os.environ.get('GALLEY_GA_STATE_ROOT') or Path(__file__).resolve().parents[2]) / 'temp' / 'ga_live' / 'Panel'

if __name__ == '__main__':
    PANEL.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(['swiftc', Path(__file__).with_name('Panel.swift'), '-o', PANEL], check=True)
    if len(sys.argv) > 1:
        shutil.copy2(sys.argv[1], PANEL.with_name('ffmpeg'))
