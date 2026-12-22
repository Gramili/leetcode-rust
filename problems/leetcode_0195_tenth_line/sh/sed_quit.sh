# -n gasi podrazumevano ispisivanje svakog reda.
# Na desetom redu: p ga ispiše, a q odmah prekine čitanje.
sed -n '10{p;q;}' file.txt
