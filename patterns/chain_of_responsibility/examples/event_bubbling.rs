//! Pritisnut taster u prozoru: događaj kreće od polja u kome je kursor i
//! penje se ka roditelju dok ga neko ne potroši.

/// Handler: deo prozora. Sledeća karika je roditelj, po indeksu.
struct Widget {
    name: &'static str,
    parent: Option<usize>,
    /// Tasteri koje ovaj deo ume da obradi, i šta tada uradi.
    keys: Vec<(&'static str, &'static str)>,
}

struct Window {
    widgets: Vec<Widget>,
}

impl Window {
    fn add(
        &mut self,
        name: &'static str,
        parent: Option<usize>,
        keys: &[(&'static str, &'static str)],
    ) -> usize {
        self.widgets.push(Widget {
            name,
            parent,
            keys: keys.to_vec(),
        });
        self.widgets.len() - 1
    }

    /// Lanac se nigde ne sastavlja: on je put od dela do korena.
    fn press(&self, focus: usize, key: &str) -> String {
        let mut at = Some(focus);
        let mut steps = 0;
        while let Some(i) = at {
            let widget = &self.widgets[i];
            let hit = widget.keys.iter().find(|k| k.0 == key);
            if let Some((_, does)) = hit {
                // Potrošen događaj se dalje ne penje.
                return format!("{} {does}, koraka {steps}", widget.name);
            }
            at = widget.parent;
            steps += 1;
        }
        "niko".to_string()
    }
}

fn main() {
    let mut w = Window {
        widgets: Vec::new(),
    };
    let window = w.add(
        "prozor",
        None,
        &[("Esc", "se zatvara"), ("F1", "daje pomoć")],
    );
    let dialog = w.add("dijalog", Some(window), &[("Esc", "se sklanja")]);
    let field = w.add("polje", Some(dialog), &[("Enter", "prima tekst")]);

    println!("polje, Enter: {}", w.press(field, "Enter"));
    println!("polje, Esc: {}", w.press(field, "Esc"));
    println!("polje, F1: {}", w.press(field, "F1"));
    // Isti taster, drugi početak: prozor nema dijalog iznad sebe.
    println!("prozor, Esc: {}", w.press(window, "Esc"));
    println!("polje, F9: {}", w.press(field, "F9"));
}
