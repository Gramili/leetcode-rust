//! Upis u fajl: brojanje bajtova i kontrolni zbir kao omotači oko `Write`.
use std::io::{self, Write};

/// Decorator: broji bajtove koji prođu.
struct Counted<W> {
    inner: W,
    bytes: usize,
}

impl<W: Write> Write for Counted<W> {
    fn write(&mut self, data: &[u8]) -> io::Result<usize> {
        // Unutrašnji sme da primi i manje nego što je ponuđeno.
        let n = self.inner.write(data)?;
        self.bytes += n;
        Ok(n)
    }
    fn flush(&mut self) -> io::Result<()> {
        self.inner.flush()
    }
}

/// Decorator: usput računa zbir, da se kasnije otkrije oštećen fajl.
struct Checksum<W> {
    inner: W,
    sum: u32,
}

impl<W: Write> Write for Checksum<W> {
    fn write(&mut self, data: &[u8]) -> io::Result<usize> {
        let n = self.inner.write(data)?;
        // U zbir ulazi samo ono što je stvarno upisano.
        for &b in &data[..n] {
            self.sum = self.sum.wrapping_mul(31).wrapping_add(b as u32);
        }
        Ok(n)
    }
    fn flush(&mut self) -> io::Result<()> {
        self.inner.flush()
    }
}

/// Klijent: piše izveštaj u bilo šta što je `Write`.
fn report(out: &mut impl Write) -> io::Result<()> {
    writeln!(out, "januar 120")?;
    writeln!(out, "februar 95")
}

fn main() -> io::Result<()> {
    // `Vec<u8>` je ovde umesto fajla; i on je `Write`.
    let counted = Counted {
        inner: Vec::new(),
        bytes: 0,
    };
    let mut out = Checksum {
        inner: counted,
        sum: 0,
    };
    report(&mut out)?;
    println!("bajtova: {}", out.inner.bytes);
    println!("zbir: {:08x}", out.sum);
    // Kroz slojeve se dolazi do originala, i on je običan niz.
    let text = String::from_utf8_lossy(&out.inner.inner);
    println!("redova: {}", text.lines().count());
    Ok(())
}
