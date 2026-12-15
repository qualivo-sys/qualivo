#!/usr/bin/env python3
"""python3 montar.py <muda.mp4> <final.mp4>: une el vídeo mudo con voz/mezcla.wav."""
import subprocess, sys, os
A = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', sys.argv[1], '-i', f'{A}/voz/mezcla.wav', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-shortest', sys.argv[2]], check=True)
