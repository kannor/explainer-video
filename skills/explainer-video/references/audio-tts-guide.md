# Audio, Neural TTS & `-14 LUFS` Sound Design Guide

## 1. Voiceover Options
1. **Bring your own voiceover**: Pass a recorded `.wav` or `.mp3` to `mix_master.py --voice <path>`.
2. **Local TTS and timing**: Run `core/audio/tts_align.py --offline` for macOS `say` or, where it is unavailable, a silent track with paced caption cues. The script outputs 48 kHz stereo WAV, caption JSON, and SRT.
3. **Optional network TTS**: Get explicit user approval for the provider, the exact narration to send, and any cost. Keyless Edge TTS still sends narration off-device. If the user chooses OpenSpeaker, the bundled `core/audio/openspeaker-tts.mjs` adapter has offline `--help` and requires `--allow-network` for a billable request. The user sets `OPENSPEAKER_API_KEY` locally; never request it in chat or configure an MCP server.

## 2. Procedural Foley SFX (`core/audio/synth_audio.py`)
14 zero-royalty studio Foley sounds synthesized mathematically in 48kHz stereo:
`whoosh`, `pop`, `click`, `keystroke`, `marker`, `riser`, `sub_drop`, `chime`, `radar_ping`, `paper_flip`, `data_tick`, `glitch`, `shutter`, `stamp`.

## 3. Procedural Ambient BGM Beds
6 low-pass-filtered underscore beds engineered to sit cleanly underneath speech without masking vocal frequencies (`200Hz–4kHz`):
- `editorial_pulse`: Warm rhythmic pluck + chord progression (Vox / NYT / Swiss styles)
- `minimal_pad`: Deep contemplative ambient fifths (Dan Koe / Zen / Math styles)
- `cyber_grid`: Crisp synth pulse (AI pipelines / CLI / Blueprint / 3D Globe)
- `docu_drone`: Cinematic investigative tension (Dossiers / Maps / Chronicles)
- `bento_warm`: Bright modern product chords (Bento / Kurzgesagt / SaaS UI)
- `finance_drive`: Propulsive minor-seventh pulse (Bloomberg / Wealth / Leaderboard races)

## 4. Broadcast Loudness Mastering (`core/audio/mix_master.py`)
`mix_master.py` automatically ducks the BGM by `-9 dB` whenever the narrator is speaking and normalizes the final stereo WAV to YouTube's exact **`-14 LUFS` / `-1.5 dBTP`** specification.
