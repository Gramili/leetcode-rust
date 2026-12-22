/// Svako obaveštenje ume da se pošalje; poslato se upisuje u `out`.
pub trait Notice {
    fn send(&self, text: &str, out: &mut Vec<String>);
}

// Po jedan tip za svaku kombinaciju vrste i kanala.
pub struct SmsReminder;
pub struct SmsAlarm;
pub struct MailReminder;
pub struct MailAlarm;
pub struct PushReminder;
pub struct PushAlarm;

impl Notice for SmsReminder {
    fn send(&self, text: &str, out: &mut Vec<String>) {
        // SMS ide u komadima od 20 znakova.
        let letters: Vec<char> = text.chars().collect();
        for piece in letters.chunks(20) {
            out.push(format!("sms: {}", String::from_iter(piece)));
        }
    }
}

impl Notice for SmsAlarm {
    fn send(&self, text: &str, out: &mut Vec<String>) {
        let urgent = format!("HITNO: {text}");
        let letters: Vec<char> = urgent.chars().collect();
        for _ in 0..3 {
            // Ista podela na komade, prepisana iz SmsReminder.
            for part in letters.chunks(20) {
                out.push(format!("sms: {}", String::from_iter(part)));
            }
        }
    }
}

impl Notice for MailReminder {
    fn send(&self, text: &str, out: &mut Vec<String>) {
        out.push(format!("mejl: {text}"));
    }
}

impl Notice for MailAlarm {
    fn send(&self, text: &str, out: &mut Vec<String>) {
        // Isto pravilo o hitnosti, prepisano iz SmsAlarm.
        for _round in 0..3 {
            out.push(format!("mejl: HITNO: {text}"));
        }
    }
}

impl Notice for PushReminder {
    fn send(&self, text: &str, out: &mut Vec<String>) {
        out.push(format!("push: {text}"));
    }
}

impl Notice for PushAlarm {
    fn send(&self, text: &str, out: &mut Vec<String>) {
        // „HITNO“ je prepisano, a ponavljanje nije.
        out.push(format!("push: HITNO: {text}"));
    }
}

/// Za svaku kombinaciju po jedna grana.
pub fn make(kind: &str, channel: &str) -> Option<Box<dyn Notice>> {
    Some(match (kind, channel) {
        ("podsetnik", "sms") => Box::new(SmsReminder),
        ("podsetnik", "mejl") => Box::new(MailReminder),
        ("podsetnik", "push") => Box::new(PushReminder),
        ("uzbuna", "sms") => Box::new(SmsAlarm),
        ("uzbuna", "mejl") => Box::new(MailAlarm),
        ("uzbuna", "push") => Box::new(PushAlarm),
        _ => return None,
    })
}
