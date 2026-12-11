const assert = require('node:assert/strict');
const fs = require('node:fs');
const test = require('node:test');
const vm = require('node:vm');

const script = fs.readFileSync('dist/assets/contact-map.js', 'utf8');
const sourceStyle = fs.readFileSync('dist/assets/contact-map-style.json', 'utf8');
const layer = (style,id) => style.layers.find(item => item.id === id).layout['text-field'];

async function mapOptions(htmlLang) {
  let options;
  let pluginReady = false;
  let loaded;
  const mapLoaded = new Promise(resolve => { loaded = resolve; });
  const card = {
    dataset: {},
    querySelector() { return {}; }
  };
  const fakeApi = {
    async setRTLTextPlugin() { pluginReady = true; },
    Map: class {
      constructor(opts) {
        assert.equal(pluginReady, true, 'right-to-left shaping is ready before placing labels');
        options = opts;
        this.touchZoomRotate = {disableRotation() {}};
      }
      addControl() {}
      once(event, callback) { callback(); loaded(); }
      getCanvas() { return {}; }
      getSource() { return {}; }
    },
    NavigationControl: class {}
  };
  vm.runInNewContext(script, {
    document: {
      documentElement: {lang:htmlLang},
      querySelector() { return card; },
      createElement() {
        return {listeners:{},addEventListener(event, fn) { this.listeners[event] = fn; }};
      },
      head: {append(node) { node.listeners.load(); }}
    },
    window: {maplibregl:fakeApi},
    async fetch(url) {
      assert.match(url, /contact-map-style\.json/);
      return {ok:true,async json() { return JSON.parse(sourceStyle); }};
    },
    setTimeout,
    clearTimeout
  });
  await mapLoaded;
  assert.equal(card.dataset.mapMode, 'vector');
  return JSON.parse(JSON.stringify(options));
}

test('Contact map defaults to English and keeps its route shield labels', {timeout:2000}, async () => {
  const en = await mapOptions('');
  assert.deepEqual(layer(en.style,'highway-name-major'), ['coalesce',['get','name:en'],['get','name_en'],['get','name:latin'],['get','name'],['get','name:nonlatin']]);
  assert.deepEqual(layer(en.style,'label_city').slice(0,4), layer(en.style,'highway-name-major').slice(0,4));
  assert.deepEqual(layer(en.style,'highway-shield-non-us'), ['to-string',['get','ref']]);
  assert.equal(en.locale, undefined);
});

test('Arabic pages use Arabic labels and visible controls', {timeout:2000}, async () => {
  const ar = await mapOptions('ar-EG');
  assert.deepEqual(layer(ar.style,'highway-name-major').slice(0,4), ['coalesce',['get','name:ar'],['get','name_ar'],['get','name:nonlatin']]);
  assert.equal(ar.locale['NavigationControl.ZoomIn'], 'تكبير الخريطة');
});
