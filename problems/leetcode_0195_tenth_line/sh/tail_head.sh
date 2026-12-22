# +10 znači „počni od desetog reda“, a ne „poslednjih deset“.
# Od onoga što ostane uzima se samo prvi red; ako ne ostane ništa, nema ga.
tail -n +10 file.txt | head -n 1
