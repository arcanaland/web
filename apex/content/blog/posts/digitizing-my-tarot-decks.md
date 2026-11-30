---
slug: "digitizing-my-tarot-decks"
date: "2026-11-29"
---
# Digitizing My Tarot Decks

<video src="./reading.webm" autoplay loop></video>

I became interested in the fascinating world of tarot after playing an embarrassing amount of Balatro on my Steam Deck and wondering what those strange mystical cards in the game actually were. After purchasing my first tarot deck out of curiosity, I became hooked and have since amassed a healthy collection of personal decks that I enjoy sifting through and admiring their beautiful and mesmerizing artwork.

I wanted to compare the artwork across my decks and wondered how difficult it would be to create a desktop application that would allow me to view my tarot cards on the computer. That thought spawned the [Arcana Land](https://arcana.land) project and the [Tarot Canvas](https://flathub.org/en/apps/land.arcana.TarotCanvas) desktop application for Linux.

## From Card To Image

![A 3D-printed scanning jig for tarot cards](./jig.jpeg)

Before I could start scanning cards, I needed to first design the file format and layout for a tarot deck on disk. The [Tarot Specifications](https://github.com/arcanaland/specifications) repo started with a simple Markdown sketch, but eventually ballooned into a behemoth [69-page PDF](https://github.com/arcanaland/specifications/releases/download/deck%2Fv2.0-rc.1/deck-v2.0-rc.1.pdf) (nice) describing the format in painstaking detail, as well as additional formal specs for [Tarot Spreads](https://github.com/arcanaland/specifications/blob/spread/SPREAD.md) and [Card Meanings](https://github.com/arcanaland/specifications/blob/main/ESOTERICA.md).

Once I had the file format worked out, I started "scanning" individual cards by taking pictures of them with my iPhone and manually cropping them, which was obviously tedious and error-prone. So I pivoted into developing a a Python command-line tool named [deckle](https://github.com/arcanaland/deckle) that would help me automate this a bit.

First, I created a 3D-printed jig that would be used while scanning, which would help identify the cards within the scanned images. Once the jig and scanner are set up, then the command-line tool drives a workflow that is simple and almost meditative:

1. Place 4 cards into the jig on the scanner and run `deckle scan`
2. Once scanned, the tool uses OpenCV to find and extract the 4 cards in the image
3. While OpenCV crunches the numbers, I reload the scanner with 4 new cards and repeat

#### Organizing Images

With individual cards as raw images in a pile on disk, I need to organize them into the format described in the specification. The solution I arrived at is to open the folder of images in KDE's image viewer Gwenview and to assign each image a label in its [XDG User-Comment extended attribute](https://wiki.freedesktop.org/CommonExtendedAttributes) that corresponds to the shown card. For example, on a scan of the <span class="card">![](../../assets/cards/rider-waite-smith/major_arcana.08.webp){ .card-icon } Strength</span> card, I'd write the label `major_arcana.08` in Gwenview and for  the <span class="card">![](../../assets/cards/rider-waite-smith/minor_arcana.cups.eight.webp){ .card-icon } Eight of Cups</span>, I would write `minor_arcana.cups.eight`. 

Lastly, a final pass of the command-line tool reorganizes images based on their label and outputs them into a structured format to my `~/.local/share/tarot` library. 

=== "File tree"

    ```console
    ~/.local/share/tarot
    └── my-deck
        ├── deck.toml
        └── h2400
            ├── major_arcana
            │   ├── 00.png
            │   ├── 01.png
            │   ├── [...]
            │   └── 21.png
            └── minor_arcana
                ├── cups
                │   ├── ace.png
                │   ├── [...]
                │   └── king.png
                ├── pentacles [...]
                ├── swords [...]
                └── wands
                    ├── ace.png
                    ├── [...]
                    └── king.png
    ```

=== "`deck.toml`"
    This is an example manifest from one of my favorite decks, [The Wisdom of Pooh Tarot](https://www.rueandvervain.com/wisdom-of-pooh-tarot).

    ```toml
    [deck]
    name = "Wisdom of Pooh Tarot"
    artist = "Kat L. Amsel"

    creator = "Serefina & Angel Mesa"
    publisher = "Rue & Vervain"
    packager = "Adam Fidel <adam@arcana.land>"
    identifier = "cards.wands/deck/wisdom-of-pooh-tarot"

    attribution = "Created by Serefina & Angel Mesa. Illustrated by Kat. L Amsel"
    rights_status = "https://rightsstatements.org/vocab/InC/1.0/"
    redistribution = "none"

    related = [{ rel = "pattern", target = "land.arcana/pattern/rider-waite-smith" }]
    version = "1.0"
    schema_version = "2.0"
    ```

## Tarot Canvas

After scanning my tarot decks into images on my computer, it would be nice be able to view them in something besides a file browser. So I created the desktop app [Tarot Canvas](https://flathub.org/en/apps/land.arcana.TarotCanvas) that has evolved into more than just a tarot deck viewer.

![A screenshot of the This Might Hurt Tarot deck in Tarot Canvas](./this-might-hurt.webp)




## Future Direction

macOS and Windows





