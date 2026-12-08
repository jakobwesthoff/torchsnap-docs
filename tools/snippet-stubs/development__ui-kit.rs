// The gadget's own names in the UI kit examples. `Msg` is a view's
use torchsnap_gadget_sdk::prelude::*;
// message type. The other types hold the data a view shows, with the
// fields the examples read.

#[derive(Clone, Debug)]
pub enum Msg {
    Open(String),
    Copy(String),
    Dismiss,
    Keep,
    Publish,
    Move,
    Export,
    Delete,
}

pub struct File {
    pub name: String,
    pub folder: String,
    pub size: String,
    pub changed: i64,
}

pub struct Clip {
    pub id: String,
    pub text: String,
    pub copied: i64,
}

pub struct Emoji {
    pub shortcode: String,
    pub glyph: String,
}

pub struct Task {
    pub title: String,
    pub due: String,
    pub priority: String,
    pub scale: ui::tokens::Scale,
}

pub use std::sync::Arc;

/// A view that holds the bytes of the pictures it shows.
pub struct PhotosView {
    pub pictures: std::collections::HashMap<String, Arc<[u8]>>,
}

/// A row of a segmented control: a selectable entry labelled `label`.
pub fn pill(_key: &str, _label: &str) -> ui::Primitive<Msg> {
    ui::spacer()
}

/// The look of an entry that shows its selection.
pub fn selectable_look() -> ui::tokens::Look {
    ui::tokens::Look::default()
}

pub struct Track {
    pub title: String,
}

pub fn track_row(track: &Track) -> ui::Primitive<Msg> {
    ui::spacer()
}

pub struct Photo {
    pub thumbnail: Option<String>,
}

pub fn thumbnail_cell(_photo: &Photo, _key: &str) -> ui::Primitive<Msg> {
    ui::spacer()
}
