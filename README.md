# RoseLux

A clothing storefront in Persian with full RTL support — product catalogue, collection
pages, and the shop chrome around them.

**[Live demo](https://amir-pce.github.io/RoseLux/)**

## Structure

```
index.html        storefront
Example.html      component reference
Js/
  Product.js      the catalogue — 104 KB of product data and rendering
  Header.js       navigation, cart and search behaviour
  collection.js   collection and filtering views
  index.js        wiring
Collection/  Image/  Video/  Css/
```

**`Product.js` carries the catalogue as data rather than as markup.** Keeping products
out of the HTML is what lets the same rendering code serve the storefront, the collection
pages and the component reference — and it is the step that makes replacing the file with
a real API a small change instead of a rewrite.

`Example.html` is a component reference page: every card, badge and control in one place,
which is the cheapest way to keep a storefront visually consistent without a design
system.

## Built with

HTML · CSS · JavaScript

Static throughout. Open `index.html`.
