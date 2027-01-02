check:
    #!/bin/sh
    rc=0
    lefthook run pre-commit --all-files --no-auto-install || rc=1
    lefthook run publishable --no-auto-install || rc=1
    exit $rc
 
# Serve arcana.land
[working-directory: 'apex']
serve:
    ../scripts/look apex
    uv run --with-requirements requirements.txt zensical serve

# Run zensical for arcana.land (just apex serve)
[working-directory: 'apex']
apex *args:
    ../scripts/look apex
    uv run --with-requirements requirements.txt zensical {{args}}

# Run zensical (just docs serve)
[working-directory: 'docs']
docs *args:
    ../scripts/look docs
    uv run --with-requirements requirements.txt zensical {{args}}

# Build decks.arcana.land from its pins into decks/site/
decks:
    decks/build

# Bump cardstock and/or tuckbox
bump *names:
    scripts/bump {{names}}

# Regenerate card icons for every site with a card-icons.toml
card-icons:
    scripts/card-icons

# Regenerate dithered card art for every site with a dither.toml
dither:
    scripts/dither
