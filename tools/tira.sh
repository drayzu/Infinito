#!/bin/sh
# The whole journey in contact sheets: sh tools/tira.sh <folder> [CAP]
d=$1; export CAP=${2:-1600x900}; w=${3:-480}; c=${4:-4}
PUERTO=9371 node tools/hoja.mjs capturas/$d/a.jpg 4,10,20.6,24,30,35,38,42.5,46,50,54,57,61,64,66,70 - - $c $w &
PUERTO=9372 node tools/hoja.mjs capturas/$d/b.jpg 75,79,82,86,89.6,93,97,103,107,110,115,122,127,134,138,141 - - $c $w &
wait
PUERTO=9373 node tools/hoja.mjs capturas/$d/c.jpg 146,153,155.5,161,163,168,170,175,179,184,188,191,194,197,200,203 - - $c $w &
PUERTO=9374 node tools/hoja.mjs capturas/$d/d.jpg 205,207,209,211,213,214,216,219,224,229,236,241,244,247,251,254 - - $c $w &
wait
PUERTO=9375 node tools/hoja.mjs capturas/$d/e.jpg 257,260,263,267,271,273,278,281.5,284,287,290,293,296,299,302,305 - - $c $w &
PUERTO=9376 node tools/hoja.mjs capturas/$d/f.jpg 309,314,316.5,319,322,325,329,333,337,340,343,348,354,365,371,374,378,381,385,389,391.5,396,402,406 - - $c $w &
wait
