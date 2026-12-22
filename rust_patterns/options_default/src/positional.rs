/// Pet mesta. Šta koje znači piše samo ovde, a ne tamo gde se zove.
pub fn connect(
    host: &str,
    timeout: u32, // sekunde
    tls: bool,
    compress: bool,
    retries: u32, // koliko puta ponovo
) -> String {
    format!(
        "{host}: tls {tls}, compress {compress}, \
         timeout {timeout}, retries {retries}"
    )
}

/// Pozivalac se seća da idu dva `bool`, ali ne i kojim redom.
pub fn open_database() -> String {
    let compress = false;
    let tls = true;
    connect("db.local", 30, compress, tls, 3)
}
