// The gadget's own names in the examples of the Gadget UI pages. A
// notes gadget: `NotesView` is the view that the examples' methods
// belong to.
use torchsnap_gadget_sdk::prelude::*;

#[derive(Clone, Debug)]
pub enum Msg {
    New,
    Retry,
    Keep,
    Discard,
    Open(String),
    Delete(String),
    Copy(String),
}

#[derive(Clone)]
pub struct Note {
    pub id: String,
    pub title: String,
    pub excerpt: String,
    pub body: String,
    pub changed: i64,
    pub pinned: bool,
}

pub struct Emoji {
    pub glyph: String,
    pub name: String,
    pub shortcode: String,
}

pub struct Notes;

pub struct NotesView {
    pub notes: Vec<Note>,
    pub shown: Option<Note>,
    pub asking: bool,
}

pub type ThisGadget = NotesView;

pub fn row(note: &Note) -> ui::Primitive<Msg> {
    ui::spacer()
}

pub fn detail(note: &Note) -> ui::Primitive<Msg> {
    ui::spacer()
}

#[derive(Clone)]
pub enum Command {
    Copy(String),
}

pub fn count() -> Result<i64, String> {
    Ok(0)
}

pub fn clear_history() -> Result<(), String> {
    Ok(())
}
