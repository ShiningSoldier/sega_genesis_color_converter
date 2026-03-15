# Sega Genesis Color Converter
The Sega Genesis uses a 9-bit color system where each RGB channel is 3 bits (0-7), stored in a 16-bit word as 0000BBB0 GGG0RRR0. Modern emulators, like MAME, allows to view the palette of the game, but it's not always easy to find the exact color you want. This tool helps you to do that.

# How to use it
1. Pick a color using the color picker or enter the hex code or RGB values.
2. The tool will automatically convert it to the nearest 3-bit RGB color and display it in a way that is easy to understand.
3. You can copy the hex code, bytes, or binary representation of the color to the clipboard.
4. You can also view the full 512-color palette and copy any color from it.

# How it works
The Sega Genesis uses a 9-bit color system where each RGB channel is 3 bits (0-7), stored in a 16-bit word as 0000BBB0 GGG0RRR0. So converting from 8-bit RGB is just a matter of quantizing each channel down to 3 bits.

# License
MIT