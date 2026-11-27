
var H=[];function __h(i){H[i]();}
function get(sc,p){return p.split('.').reduce(function(o,k){return o==null?o:o[k]},sc)}
function esc(v){return String(v).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')}
function holes(t,sc){
 t=t.replace(/(on[A-Z][a-z]+)="\{\{\s*([\w.]+)\s*\}\}"/g,function(m,ev,p){var f=get(sc,p);H.push(f);return ev.toLowerCase()+'="__h('+(H.length-1)+')"'});
 return t.replace(/\{\{\s*([\w.]+)\s*\}\}/g,function(m,p){var v=get(sc,p);return v==null?'':esc(v)});
}
function R(t,sc){
 t=t.replace(/<sc-for list="\{\{([\w.]+)\}\}" as="(\w+)"[^>]*>([\s\S]*?)<\/sc-for>/g,function(m,p,as,inner){return (get(sc,p)||[]).map(function(it){var c=Object.create(sc);c[as]=it;return R(inner,c)}).join('')});
 t=t.replace(/<sc-if value="\{\{([\w.]+)\}\}"[^>]*>([\s\S]*?)<\/sc-if>/g,function(m,p,inner){return get(sc,p)?R(inner,sc):''});
 return holes(t,sc);
}
class DCLogic{constructor(p){this.props=p||{};this.state={}}setState(o){Object.assign(this.state,o);if(typeof rerender==='function')rerender()}}

class Component extends DCLogic {
constructor(props) { super(props); this.state = { mode: '3d', angle: -18, orbit: true, era: 1 }; }
renderVals() {
const is3d = this.state.mode === '3d';
const on = 'padding:10px 18px;border-radius:8px;border:1px solid #eab308;background:#eab308;color:#1f2937;font-weight:600;font-family:inherit;font-size:14px;cursor:pointer;transition:all .3s';
const off = 'padding:10px 18px;border-radius:8px;border:1px solid #4b5563;background:transparent;color:#ffffff;font-weight:600;font-family:inherit;font-size:14px;cursor:pointer;transition:all .3s';
const sw = (c) => 'width:14px;height:14px;margin-top:3px;border-radius:3px;flex:none;background:' + c;
const eraData = [
{ y: '2016', img: 'img/act-2016.jpg', alt: 'Dholera Activation Area in 2016', t: 'Open farmland and salt flats, with the first trunk roads being marked out.' },
{ y: '2026', img: 'img/act-2026.jpg', alt: 'Dholera Activation Area in 2026', t: 'Wide roads, a landscaped canal front, utility tunnels, the ABCD building and the first factories in operation.' },
{ y: '2030', img: 'img/act-2030.jpg', alt: 'Planned Dholera Activation Area in 2030', t: 'The planned city: homes, offices and green corridors around a working industrial core (artist render).' }
];
const era = eraData[this.state.era];
const bar = (p, c) => 'height:100%;border-radius:8px;width:' + p + '%;background:' + c;
return {
is3d: is3d,
btn2d: is3d ? off : on,
btn3d: is3d ? on : off,
ctl: 'padding:10px 14px;border-radius:8px;border:1px solid #4b5563;background:transparent;color:#ffffff;font-family:inherit;font-size:15px;cursor:pointer',
btnOrbit: this.state.orbit ? on : off,
orbitLabel: this.state.orbit ? 'Pause Orbit' : 'Auto Orbit',
show2d: () => this.setState({ mode: '2d' }),
show3d: () => this.setState({ mode: '3d' }),
rotL: () => this.setState({ angle: this.state.angle - 30, orbit: false }),
rotR: () => this.setState({ angle: this.state.angle + 30, orbit: false }),
toggleOrbit: () => this.setState({ orbit: !this.state.orbit }),
tiltStyle: 'transform-style:preserve-3d;transition:transform 1.1s cubic-bezier(.2,.7,.2,1);' + (is3d ? 'transform:rotateX(56deg) rotateZ(' + this.state.angle + 'deg) scale(0.92) translateY(-30px)' : 'transform:none'),
spinStyle: 'transform-style:preserve-3d;border-radius:6px;' + (is3d ? 'box-shadow:0 50px 80px rgba(0,0,0,0.65),0 0 0 1px rgba(250,204,21,0.35);' : 'box-shadow:0 10px 30px rgba(0,0,0,0.4);') + (is3d && this.state.orbit ? 'animation:orbit 60s linear infinite' : 'animation:none'),
keyNums: [
{ n: '920', u: 'sq. km', l: 'Total Dholera SIR area' },
{ n: '422', u: 'sq. km', l: 'Developable area' },
{ n: '22.54', u: 'sq. km', l: 'Activation Area, Phase 1' },
{ n: '45', u: 'min', l: 'From Ahmedabad by expressway' }
],
areas: [
{ name: 'Dholera SIR', val: '920', x: '', nameStyle: 'font-weight:700;color:#1f2937', bar: bar(100, 'linear-gradient(90deg,#eab308,#facc15)') },
{ name: 'Singapore', val: '744', x: 'Dholera is 1.28x', nameStyle: 'font-weight:500;color:#4b5563', bar: bar(80.9, '#9ca3af') },
{ name: 'Mumbai', val: '603', x: 'Dholera is 1.5x', nameStyle: 'font-weight:500;color:#4b5563', bar: bar(65.5, '#9ca3af') },
{ name: 'Ahmedabad', val: '505', x: 'Dholera is 1.8x', nameStyle: 'font-weight:500;color:#4b5563', bar: bar(54.9, '#9ca3af') }
],
legend: [
{ l: 'Town Planning schemes', d: 'TP 1 to TP 6 mark where plots and neighbourhoods are being laid out.', sw: sw('#fde047') },
{ l: 'Industrial zone', d: 'Semiconductor, electronics, solar and heavy industry.', sw: sw('#8b86c6') },
{ l: 'City centre & commercial', d: 'High-access corridors for offices, retail and mixed use.', sw: sw('#e879f9') },
{ l: 'Recreation & green', d: 'Parks, sports, river front and open spaces.', sw: sw('#22c55e') },
{ l: 'International airport', d: 'Passenger and cargo airport on the DMIC.', sw: sw('#a3b18a') },
{ l: 'Expressway & arterial roads', d: 'Ahmedabad–Dholera Expressway and 250 m spine roads.', sw: sw('#f97316') },
{ l: 'Coastal & non-development', d: 'Protected coastal and agricultural belts.', sw: sw('#a5f3fc') }
],
connect: [
{ img: 'img/expressway.jpg', tag: 'OPERATIONAL 2026', title: 'Ahmedabad–Dholera Expressway', text: 'Running since end of March 2026, cutting the drive from 2.5 hours to about 45 minutes.' },
{ img: 'img/airport.jpg', tag: 'DMIC', title: 'Dholera International Airport', text: 'Planned as the largest airport in Western India for cargo and passengers.' },
{ img: 'img/u-runway.jpg', tag: '₹20,667 CR', title: 'Semi High-Speed Rail', text: 'Ahmedabad to Dholera at 220 kmph: 134 km and 13 stations, planned over 4 years.' },
{ img: 'img/solar.jpg', tag: '4,400 MW', title: 'Dholera Solar Park', text: 'Over 8,500 ha with CRZ clearance. Phase I is 1,000 MW, including 300 MW by Tata Power.' },
{ img: 'img/u-interchange.jpg', tag: '250 M ROADS', title: 'Metro & Freight Corridor', text: 'A planned metro link and the Dedicated Freight Corridor connect city, ports and industry.' },
{ img: 'img/renew.jpg', tag: '100 ACRES', title: 'ReNew Solar Manufacturing', text: '2 GW of vertically integrated solar cell and module manufacturing.' }
],
fab: [
{ n: '50,000', l: 'Wafers per month' },
{ n: '28–110 nm', l: 'Process nodes' },
{ n: '2 GW', l: 'ReNew solar cells & modules' },
{ n: '₹10,000 Cr', l: 'NextGen fab' }
],
news: [
{ k: 'AEROSPACE', t: 'Adani–Embraer aircraft manufacturing plant announced.' },
{ k: 'ELECTRONICS', t: 'Inox Air ₹500 Cr electronic gas hub.' },
{ k: 'SEMICON', t: 'Tata Electronics agreement with ASML.' },
{ k: 'GLOBAL', t: 'Letter of intent signed with the UAE.' },
{ k: 'RAIL', t: 'Ahmedabad–Dholera semi high-speed rail approved.' },
{ k: 'HEALTHCARE', t: '200-bed multispeciality hospital.' },
{ k: 'POWER', t: 'Tata Power and Torrent Power projects on the ground.' },
{ k: 'ENERGY', t: 'ReNew 2 GW solar manufacturing on 100 acres.' }
],
infra: [
{ t: 'Cycle tracks & footpaths', d: 'Tree-lined, on every major road' },
{ t: 'Smart water', d: 'Smart meters with SCADA monitoring' },
{ t: '24x7 power', d: 'Smart metering and SCADA control' },
{ t: 'City-wide ICT', d: 'Wi-Fi and an integrated command centre' },
{ t: '100% waste collection', d: 'Domestic waste and industrial effluent' },
{ t: '100% water recycling', d: 'Wastewater treated and reused' },
{ t: 'Rainwater harvesting', d: 'Open storm canals with recreation edges' },
{ t: 'Waste to energy', d: 'Solid waste turned into power' }
],
eras: eraData.map((e, i) => ({
y: e.y, img: e.img, alt: e.alt,
pick: () => this.setState({ era: i }),
btn: (i === this.state.era ? 'background:#eab308;color:#ffffff;border:1px solid #eab308;' : 'background:#ffffff;color:#1f2937;border:1px solid #d1d5db;') + 'padding:10px 26px;border-radius:8px;font-weight:700;font-size:15px;font-family:inherit;cursor:pointer;transition:all .3s',
imgStyle: 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:opacity 1s ease, transform 6s ease;' + (i === this.state.era ? 'opacity:1;transform:scale(1.04)' : 'opacity:0;transform:scale(1)')
})),
eraYear: era.y,
eraText: era.t,
milestones: ['Activation Area', 'Airport', 'Expressway', 'Industrial expansion', 'Residential growth'],
industries: ['Tata Electronics', 'Tata Power', 'ReNew', 'Torrent', 'HPCL', 'Adani', 'Airbus', 'ASML', 'Vedanta', 'Foxconn', 'Reliance', 'Wipro', 'Intel', 'AECOM', 'Halcrow', 'Polycab', 'KEI', 'Avaada', 'Chiripal', 'Fine Organics', 'NextGen', 'Inox Air', 'TEL', 'Linde', 'Jabil', 'Borosil', 'Grew', 'Trafalgar'],
updates: [
{ img: 'img/u-junction.jpg', c: 'Major road junction' },
{ img: 'img/u-river.jpg', c: '6 km artificial river' },
{ img: 'img/u-circle.jpg', c: 'Traffic circle' },
{ img: 'img/u-interchange.jpg', c: 'Expressway interchange' },
{ img: 'img/u-hospital.jpg', c: 'Hospital' },
{ img: 'img/u-watertank.jpg', c: 'Water tank' },
{ img: 'img/u-stp.jpg', c: 'STP & CETP plants' },
{ img: 'img/u-adhelai.jpg', c: 'Adhelai Circle' },
{ img: 'img/u-runway.jpg', c: 'Airport runway' },
{ img: 'img/u-office.jpg', c: 'Administrative building' }
]
};
}
}
