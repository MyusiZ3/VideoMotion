"""Synthesize the original two-note motif and small foley cues beneath the VO."""

from array import array
from math import exp, pi, sin
from pathlib import Path
from random import Random
import wave


RATE = 24_000
DURATION = 57
samples = array("f", [0]) * (RATE * DURATION)
rng = Random(19)


def layer(start, length, voice, volume):
    offset = round(start * RATE)
    for i in range(round(length * RATE)):
        t = i / RATE
        fade = min(1, t / .018, (length - t) / .09)
        samples[offset + i] += voice(t) * fade * volume


def pluck(hz):
    def voice(t):
        return exp(-4.6*t) * (sin(2*pi*hz*t) + .24*sin(2*pi*2*hz*t)*exp(-5*t))
    return voice


layer(5.26, .19, lambda t: sin(2*pi*94*t) * (.62 + .38*sin(2*pi*11*t)), .075)
layer(24.05, .16, pluck(330), .055)
layer(29.56, .8, pluck(392), .105)
layer(29.82, .87, pluck(493.88), .092)
layer(46.02, .78, pluck(392), .061)
layer(46.27, .86, pluck(493.88), .058)
layer(55.3, 1.3, pluck(392), .034)


def make_road():
    filtered = 0

    def road(t):
        nonlocal filtered
        filtered = .993 * filtered + .007 * rng.uniform(-1, 1)
        rumble = (sin(2*pi*42*t + .24*sin(2*pi*1.05*t)) + .35*sin(2*pi*83*t)) * .19
        envelope = min(1, t / .8, (9.9 - t) / .62)
        return (filtered * 4.7 + rumble) * envelope

    return road


layer(29.08, 9.9, make_road(), .106)

path = Path(__file__).resolve().parents[1] / "public/audio/spotify-wrapped-sound-design.wav"
with wave.open(str(path), "wb") as file:
    file.setparams((1, 2, RATE, 0, "NONE", "not compressed"))
    file.writeframes(array("h", [int(sample * 32767) for sample in samples]).tobytes())
