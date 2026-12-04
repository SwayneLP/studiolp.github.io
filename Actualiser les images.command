#!/bin/bash
# Double-cliquer après avoir ajouté ou supprimé des images.
cd "$(dirname "$0")"
bash scripts/index-images.sh && echo 'Galeries actualisées. Rechargez votre navigateur.'
