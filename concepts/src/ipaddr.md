---
title: IpAddr
summary: Tipovi iz std::net za IPv4 i IPv6 adrese; čitaju tekst kroz parse, čuvaju adresu kao broj i ispisuju je u dogovorenom obliku.
related: parse, enum, match, split, tekst, from-be-bytes-i-to-be-bytes
docs: IpAddr | https://doc.rust-lang.org/std/net/enum.IpAddr.html
docs: Ipv4Addr | https://doc.rust-lang.org/std/net/struct.Ipv4Addr.html
docs: Ipv6Addr | https://doc.rust-lang.org/std/net/struct.Ipv6Addr.html
---
## Šta su

Modul `std::net` ima tri tipa za adrese:

| Tip | Šta čuva |
|---|---|
| `Ipv4Addr` | četiri bajta |
| `Ipv6Addr` | šesnaest bajtova, odnosno osam grupa po 16 bitova |
| `IpAddr` | jednu od te dve; to je [enum](pojam:enum) sa varijantama `V4` i `V6` |

Tekst postaje adresa kroz [parse](pojam:parse), kao i broj:

```rust
use std::net::{IpAddr, Ipv4Addr, Ipv6Addr};

let v4: Ipv4Addr = "172.16.254.1".parse().unwrap();
assert_eq!(v4.octets(), [172, 16, 254, 1]);

let v6: Ipv6Addr = "2001:db8::1".parse().unwrap();
assert_eq!(v6.segments(), [0x2001, 0xdb8, 0, 0, 0, 0, 0, 1]);

// IpAddr prihvata obe vrste i pamti koja je bila.
let any: IpAddr = "::1".parse().unwrap();
assert!(any.is_ipv6() && any.is_loopback());
assert!("nije adresa".parse::<IpAddr>().is_err());
```

## Zašto ne ostaviti tekst

Ista IPv6 adresa ima mnogo zapisa. Kao tekst su različiti, a kao vrednost isti:

```rust
use std::net::Ipv6Addr;

let short: Ipv6Addr = "2001:db8::1".parse().unwrap();
let full: Ipv6Addr = "2001:0DB8:0:0:0:0:0:0001".parse().unwrap();
assert_eq!(short, full);
// Ispis je uvek u istom, skraćenom obliku.
assert_eq!(full.to_string(), "2001:db8::1");
```

Ko adrese poredi, broji ili koristi kao ključ mape, neka ih prvo pročita. Uz to su vrednosti manje od teksta i imaju poredak:

```rust
use std::net::Ipv4Addr;

let mut list: Vec<Ipv4Addr> =
    ["10.0.0.10", "10.0.0.9"].iter().map(|s| s.parse().unwrap()).collect();
list.sort();
// Kao tekst bi "10.0.0.10" bilo ispred "10.0.0.9".
assert_eq!(list[0], Ipv4Addr::new(10, 0, 0, 9));
assert!("10.0.0.10" < "10.0.0.9");
```

## Šta tačno prihvata

IPv4 je strog: četiri dela od 0 do 255, bez suvišnih nula.

```rust
use std::net::Ipv4Addr;
let ok = |text: &str| text.parse::<Ipv4Addr>().is_ok();

assert!(ok("0.0.0.0") && ok("255.255.255.255"));
assert!(!ok("01.1.1.1")); // suvišna nula
assert!(!ok("1.1.1.256"));
assert!(!ok("1.1.1") && !ok("1.1.1.1.1"));
assert!(!ok("127.1")); // kratak oblik, koji neki alati čitaju
assert!(!ok(" 1.1.1.1")); // ni razmak se ne preskače
```

IPv6 dozvoljava nule na početku grupe, skraćenje `::` i IPv4 na mestu poslednje dve grupe:

```rust
use std::net::Ipv6Addr;
let ok = |text: &str| text.parse::<Ipv6Addr>().is_ok();

assert!(ok("1:2:3:4:5:6:7:0008"));
assert!(!ok("1:2:3:4:5:6:7:00008")); // pet cifara
assert!(ok("::") && ok("1::") && ok("::1"));
assert!(!ok("1::2::3")); // skraćenje sme samo jednom
assert!(!ok("1:2:3:4::5:6:7:8")); // nema šta da zameni
assert!(ok("::ffff:1.2.3.4") && ok("1:2:3:4:5:6:1.2.3.4"));
```

Tu se biblioteka razlikuje od zadatka [Validate IP Address](problem:0468#biblioteka), koji ne prihvata ni skraćenje ni umetnutu IPv4 adresu.

## Rad sa vrstama

Kad je bitno koja je vrsta stigla, ide [match](pojam:match):

```rust
use std::net::IpAddr;

fn kind(text: &str) -> &'static str {
    match text.parse() {
        Ok(IpAddr::V4(_)) => "IPv4",
        Ok(IpAddr::V6(_)) => "IPv6",
        Err(_) => "nije adresa",
    }
}
assert_eq!(kind("8.8.8.8"), "IPv4");
assert_eq!(kind("fe80::1"), "IPv6");
assert_eq!(kind("8.8.8"), "nije adresa");
```

## Zamke

- **IPv4 u IPv6 obliku.** `::ffff:1.2.3.4` je IPv6 vrednost i nije jednaka sa `1.2.3.4`. Metoda `to_canonical` je svede na IPv4 kad može:

```rust
use std::net::IpAddr;
let mapped: IpAddr = "::ffff:1.2.3.4".parse().unwrap();
let plain: IpAddr = "1.2.3.4".parse().unwrap();
assert_ne!(mapped, plain);
assert_eq!(mapped.to_canonical(), plain);
```

- **Adresa sa portom** nije `IpAddr`. Za `1.2.3.4:80` i `[::1]:80` postoji `SocketAddr`.
- **Opseg mreže**, kao `10.0.0.0/8`, standardna biblioteka ne čita.
- **Ispravan zapis ne znači da adresa postoji.** `parse` gleda samo tekst i nikoga ne zove preko mreže.
