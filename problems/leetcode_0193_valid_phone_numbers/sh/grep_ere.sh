# ^ je početak reda, a $ kraj: ceo red mora da bude broj, a ne samo da ga sadrži.
# Grupa u zagradama bira oblik početka; \( i \) su prave zagrade iz teksta.
grep -E '^([0-9]{3}-|\([0-9]{3}\) )[0-9]{3}-[0-9]{4}$' file.txt
