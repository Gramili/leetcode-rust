//! Gotovi tipovi `Ipv4Addr` i `Ipv6Addr`, uz dve provere za zapise koje
//! biblioteka dozvoljava, a zadatak ne.
//! Vreme O(n), dodatna memorija O(1).

use std::net::{Ipv4Addr, Ipv6Addr};

pub fn valid_ip_address(query_ip: String) -> String {
    // Za IPv4 su pravila ista: četiri broja do 255, bez vodećih nula.
    let v4 = query_ip.parse::<Ipv4Addr>().is_ok();
    // IPv6 u biblioteci sme da se skrati: "::" zamenjuje niz nula.
    let short = query_ip.contains("::");
    // Sme i da se završi kao IPv4: "::ffff:1.2.3.4".
    let mixed = query_ip.contains('.');
    let answer = if v4 {
        "IPv4"
    } else if !short && !mixed && query_ip.parse::<Ipv6Addr>().is_ok() {
        "IPv6"
    } else {
        "Neither"
    };
    answer.to_string()
}
