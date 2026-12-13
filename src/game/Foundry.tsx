import { memo, useEffect, useRef, type WheelEvent } from 'react';
import { crystalIcon, gemIcon, lockIcon, partIcon } from './art/sprites';
import {
  BARRELS, CYCLE, DEEP, FLOOR_COSTS, Game, MAX_FLOORS, MINERALS, RESERVE, SELL, SURGE_DURATION, SURGE_MULT, TABS, TOTEM, TRADE, TRADE_ORDER, UPGRADE_ORDER,
  items, money, rpmText, upgrades, type Network, type Panel, type Pref, type Tab,
} from './game';
import { useFoundry } from './useFoundry';
import { assetUrls } from './assets';

function Icon({ name, className = '' }: { name: string; className?: string }) {
  return <img src={assetUrls[`sprites/${name}.png`]!} alt="" draggable={false} className={`sprite ${className}`} />;
}

// Parts without a hand-drawn icon are rasterized from their in-game sprite.
function CanvasIcon({ source, className = '' }: { source: HTMLCanvasElement; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.width = source.width;
    el.height = source.height;
    el.getContext('2d')!.drawImage(source, 0, 0);
  }, [source]);
  return <canvas ref={ref} className={`sprite generated ${className}`} aria-hidden />;
}

function PartIcon({ id, className = '' }: { id: number; className?: string }) {
  return <CanvasIcon source={partIcon(id)} className={className} />;
}

function Rivets() {
  return <span aria-hidden className="rivets"><i /><i /><i /><i /></span>;
}

function shortPrice(price: number) {
  if (price < 1000) return String(price);
  return price % 1000 === 0 ? `${price / 1000}K` : `${(price / 1000).toFixed(1)}K`;
}

function Objective({ game }: { game: Game }) {
  const { notice, goal, running } = game;
  const tag = game.floors > 1 ? <span className="objective-floor">F{game.floor + 1}</span> : null;
  if (notice) return <>{tag}{notice}</>;
  if (!game.floorLinked) {
    return <>{tag}Link this floor's <em>drive gear</em> to its <em>tower gear</em></>;
  }
  if (!running) return <>{tag}Press <em>SPIN</em> to reach <em>{rpmText(game.target)} RPM</em></>;
  if (!goal) return <>{tag}All speed goals complete!</>;
  return <>{tag}Reach <em>{goal[0]!} RPM</em> <span className="reward inline-flex items-center"><Icon name="bit" />+{money(goal[1]!)}</span></>;
}

function Telemetry({ game }: { game: Game }) {
  const { network, running, liveHeat, surging, ore, oreTotal, oreCap } = game;
  const shownHeat = running ? liveHeat : network.heat;
  const showHeat = network.rawHeat > 0 || liveHeat > 0.5;
  const { state, mult, ratio } = game.thermal;
  const liveMult = network.ratioMult * (1 + network.beltBonus) * (1 + network.oilSpeedBonus) * (1 + network.resonanceBonus) * mult;
  const totalMult = liveMult * (surging ? SURGE_MULT : 1);
  const showMult = network.linked && (Math.abs(totalMult - 1) > 0.005 || surging);
  const warn = game.spilling ? 'NO BARREL' : game.jammed ? 'BARRELS FULL' : '';
  if (!showHeat && !showMult && !oreCap && !warn) return null;
  const fill = Math.min(1, ratio);
  const thermalLabel = state === 'overheat'
    ? `OVERHEAT x${mult.toFixed(2)}`
    : state === 'hot'
      ? `HOT +${Math.round((mult - 1) * 100)}%`
      : `${Math.round(shownHeat)}/${network.heatCap}`;
  return (
    <div className="telemetry flex items-center">
      {showMult && (
        <span className={`chip panel ${surging ? 'surging' : ''}`}>
          x{totalMult.toFixed(2)} SPD
        </span>
      )}
      {game.floors > 1 && (
        <span className={`chip panel tower-chip ${game.linkedFloors === 0 ? 'idle' : ''}`} title="Floors feeding the same tower">
          {game.linkedFloors}/{game.floors} DRIVE
        </span>
      )}
      {showHeat && (
        <span className={`heat-chip panel flex items-center ${state}`}>
          <Icon name="flame" />
          <span className="heat-track">
            <i className="heat-sweet" />
            <i className="heat-fill" style={{ transform: `scaleX(${fill})` }} />
          </span>
          <span className="heat-label">{thermalLabel}</span>
        </span>
      )}
      {oreCap > 0 && (
        <button className={`chip panel ore-chip ${game.jammed ? 'full' : ''}`} title="Open the mineral market (B)" onClick={() => game.open('market')}>
          <CanvasIcon source={crystalIcon(oreTotal > 0 ? ore.indexOf(Math.max(...ore)) : 0)} className="ore" />
          {oreTotal}/{oreCap}
        </button>
      )}
      {warn && <span className="chip panel warn-chip">{warn}</span>}
    </div>
  );
}

function Readout({ game }: { game: Game }) {
  const rawAngle = -104 + 205 * Math.log1p(game.rpm * 6) / Math.log(15000);
  const angle = Math.max(-104, Math.min(104, rawAngle));
  const rate = game.income < 1000 ? Math.round(game.income) : money(game.income);
  return (
    <div className="readout absolute pointer-events-none">
      <div className={`meter-bar panel flex items-center ${game.cash >= 1000 || game.income >= 1000 ? 'wide' : ''}`}>
        <Rivets />
        <div className="balance flex items-center" aria-label={`${Math.floor(game.cash)} coins`}>
          <Icon name="coin" />
          <span className="count">{money(game.cash)}</span>
          <span className="rate">+{rate}/s</span>
        </div>
        <div className="separator" />
        <div className="speed flex items-center">
          <span className="gauge relative">
            <Icon name="meter" />
            <i style={{ transform: `rotate(${angle}deg)` }} />
          </span>
          <span className="count">{rpmText(game.rpm)}</span>
          <span className="rpm">RPM</span>
        </div>
      </div>
      <div className="objective flex items-center" role="status">
        <Icon name="rank" />
        <span><Objective game={game} /></span>
      </div>
      <Telemetry game={game} />
    </div>
  );
}

function UtilityButtons({ game }: { game: Game }) {
  return (
    <nav className="utilities absolute flex" aria-label="Game controls">
      <button className={`panel square market ${game.oreTotal > 0 ? 'stocked' : ''}`}
        aria-label={`Mineral market: ${game.oreTotal} minerals stored`}
        title="Mineral market: sell minerals, trade for blueprints (B)" onClick={() => game.open('market')}>
        <CanvasIcon source={gemIcon()} />
        {game.oreTotal > 0 && <i className="market-badge">{game.oreTotal}</i>}
      </button>
      <button className="panel square" aria-label="How to play" title="How to play (?)" onClick={() => game.open('help')}>
        <Icon name="help" />
      </button>
      <button className="panel square" aria-label={game.prefs.sound ? 'Mute sound' : 'Enable sound'}
        title={game.prefs.sound ? 'Mute sound (M)' : 'Enable sound (M)'} onClick={() => game.toggle('sound')}>
        <Icon name={game.prefs.sound ? 'sound' : 'mute'} />
      </button>
      <button className="panel square" aria-label="Settings" title="Settings (Esc)" onClick={() => game.open('settings')}>
        <Icon name="options" />
      </button>
    </nav>
  );
}

function Tool({ game, id, hotkey }: { game: Game; id: number; hotkey: string }) {
  const eraser = id === SELL;
  const item = eraser ? null : items[id]!;
  const locked = !eraser && !game.unlocked[id]!;
  const description = eraser
    ? 'Remove part, full refund'
    : locked
      ? `${item!.name}, locked. Trade ${TRADE[id]!} minerals in the market.`
      : `${item!.name}, ${item!.price} coins, ${item!.detail}`;
  function choose() {
    game.choose(id);
    if (!locked && window.matchMedia('(hover: none)').matches) {
      game.show(eraser ? 'Tap a part for a full refund' : `${item!.name}: ${item!.short}`, 2);
    }
  }
  return (
    <div className={`slot-holder relative ${eraser ? 'eraser' : item!.kind}`}>
      <button className={`slot flex flex-col items-center justify-end ${locked ? 'locked' : ''}`} aria-label={description}
        aria-pressed={game.selected === id} onClick={choose}>
        <span className="hotkey">{hotkey}</span>
        {!eraser && item!.kind !== 'gears' && (
          <span className={`tag ${item!.conducts ? 'link' : 'aura'}`} aria-hidden />
        )}
        {eraser ? <Icon name="remove" className="equipment" />
          : item!.id >= 10 ? <PartIcon id={item!.id} className="equipment" />
          : <Icon name={item!.icon} className="equipment" />}
        <span className="price flex items-center justify-center">
          {eraser ? 'Remove' : locked ? <><CanvasIcon source={lockIcon()} className="lock" />{TRADE[id]!}</> : <><Icon name="bit" />{shortPrice(item!.price)}</>}
        </span>
      </button>
      <div className={`tooltip panel pointer-events-none absolute ${item && item.kind !== 'gears' ? 'wide-tip' : ''}`} aria-hidden>
        <div>{eraser ? 'Remove part' : item!.name}</div>
        <small>{eraser ? 'Full coin refund' : locked ? `Trade ${TRADE[id]!} minerals` : item!.short}</small>
        {item && item.kind !== 'gears' && <p className="tip-detail">{item.detail}</p>}
      </div>
    </div>
  );
}

// Top-to-bottom floor order (F4 down to F1), allocated once.
const FLOOR_ORDER = Array.from({ length: MAX_FLOORS }, (_, i) => MAX_FLOORS - 1 - i);

type FloorRailProps = {
  game: Game;
  open: boolean;
  floor: number;
  floors: number;
  running: boolean;
  canBuild: boolean;
  network: Network;
};

// Memoized against discrete floor/network state so the 14 Hz spin tick loop
// never re-renders the lift drawer unless something it displays actually changes.
const FloorRail = memo(function FloorRail({ game, open, floor, floors, running, canBuild, network }: FloorRailProps) {
  const tabRef = useRef<HTMLButtonElement>(null);
  const hideRef = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef(false);
  const lastWheel = useRef(0);

  useEffect(() => {
    if (!returnFocus.current) return;
    returnFocus.current = false;
    const target = open ? hideRef.current : tabRef.current;
    if (target) requestAnimationFrame(() => target.focus({ preventScroll: true }));
  }, [open]);

  function toggle(from: HTMLButtonElement) {
    returnFocus.current = from.matches(':focus-visible');
    game.toggleLift();
  }

  function onWheel(e: WheelEvent<HTMLElement>) {
    if (game.panel || !e.deltaY || floors < 2) return;
    const now = performance.now();
    if (now - lastWheel.current < 140) return;
    lastWheel.current = now;
    game.setFloor(floor + (e.deltaY < 0 ? 1 : -1));
  }

  const slot = MAX_FLOORS - 1 - floor;
  const currentLinked = !!network.floorLinked[floor]!;
  const totalTorque = network.torque;

  return (
    <nav
      className={`floor-rail absolute ${open ? 'is-open' : 'is-closed'} ${running ? 'is-running' : ''}`}
      aria-label="Floor lift"
      onWheel={onWheel}
    >
      <button
        ref={tabRef}
        type="button"
        className="floor-tab"
        aria-label={`Show floor selector, currently Floor ${floor + 1}, ${floors} of ${MAX_FLOORS} built${canBuild ? ', new floor affordable' : ''}`}
        aria-expanded={open}
        aria-controls="floor-drawer"
        title="Show floor selector (L)"
        inert={open}
        onClick={e => toggle(e.currentTarget)}
      >
        <i className="floor-chev right" aria-hidden />
        <span className="floor-tab-num" aria-hidden>F{floor + 1}</span>
        <span className="floor-pips" aria-hidden>
          {FLOOR_ORDER.map(f => {
            const owned = f < floors;
            const next = f === floors;
            const linked = owned && network.floorLinked[f]!;
            const cls = owned
              ? (linked ? 'on' : 'off')
              : (next && canBuild ? 'buy' : 'dim');
            return <i key={f} className={`${cls}${f === floor ? ' cur' : ''}`} />;
          })}
        </span>
        {canBuild && <i className="floor-tab-dot" aria-hidden />}
      </button>

      <div id="floor-drawer" className="floor-drawer" inert={!open}>
        <span className="floor-rivets" aria-hidden><i /><i /></span>
        <div className="floor-head">
          <Icon name="gear0" className="floor-wheel" />
          <span className="floor-title" aria-hidden>LIFT</span>
          <span className="floor-count" aria-hidden>{floors}/{MAX_FLOORS}</span>
          <button
            ref={hideRef}
            type="button"
            className="floor-hide"
            aria-label="Hide floor selector"
            aria-expanded={open}
            aria-controls="floor-drawer"
            title="Hide floor selector (L)"
            onClick={e => toggle(e.currentTarget)}
          >
            <i className="floor-chev left" aria-hidden />
          </button>
        </div>

        <div className="floor-shaft">
          <span className="floor-track" aria-hidden />
          <span className="floor-carriage" style={{ transform: `translateY(${slot * 100}%)` }} aria-hidden>
            <i className={currentLinked ? 'on' : 'off'} />
          </span>
          <div className="floor-stops">
            {FLOOR_ORDER.map(f => {
              const owned = f < floors;
              const next = f === floors;
              const active = f === floor;
              const cost = FLOOR_COSTS[f]!;
              const linked = owned && network.floorLinked[f]!;
              const share = linked && totalTorque > 0 ? network.floorTorque[f]! / totalTorque : 0;
              const pct = Math.round(share * 100);
              const label = owned
                ? `Floor ${f + 1}${active ? ', current' : ''}, ${linked ? `linked, ${pct}% of tower torque` : 'not linked to the tower'}`
                : next
                  ? `Build floor ${f + 1} for ${money(cost)} coins`
                  : `Floor ${f + 1} locked`;
              const title = owned
                ? `Floor ${f + 1}: ${linked ? `${pct}% of tower torque` : 'not linked'} (, / . to switch)`
                : next ? `Build floor ${f + 1} (${money(cost)} coins)` : `Build floor ${floors + 1} first`;
              return (
                <button
                  key={f}
                  type="button"
                  className={`floor-btn${active ? ' active' : ''}${linked ? ' is-linked' : ''}${next ? ' is-next' : ''}${!owned && !next ? ' is-locked' : ''}${next && canBuild ? ' is-affordable' : ''}`}
                  aria-label={label}
                  aria-current={active ? 'true' : undefined}
                  data-floor={f + 1}
                  title={title}
                  disabled={!owned && !next}
                  onClick={() => owned ? game.setFloor(f) : game.buyFloor()}
                >
                  <span className="floor-row" aria-hidden>
                    <span className="floor-num">F{f + 1}</span>
                    {owned ? (
                      <span className={`floor-tag ${linked ? 'on' : 'off'}`}>
                        <i className="floor-led" />
                        {linked ? (floors > 1 ? `${pct}%` : 'ON') : 'IDLE'}
                      </span>
                    ) : next ? (
                      <span className="floor-plus">+</span>
                    ) : (
                      <i className="floor-lock" />
                    )}
                  </span>
                  {owned ? (
                    <span className="floor-meter" aria-hidden>
                      <i style={{ transform: `scaleX(${share})` }} />
                    </span>
                  ) : next ? (
                    <span className="floor-price" aria-hidden>
                      <Icon name="bit" />{shortPrice(cost)}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
});

function SurgeButton({ game }: { game: Game }) {
  if (!game.running) return null;
  const { surging, surgeReady, surgeCharge, surgeLeft } = game;
  const fill = surging ? surgeLeft / SURGE_DURATION : surgeCharge;
  const cls = surging ? 'active' : surgeReady ? 'ready' : 'charging';
  return (
    <button className={`surge panel flex items-center justify-center ${cls}`}
      disabled={!surgeReady}
      title="Overdrive surge: x1.75 RPM (F)"
      aria-label={surging ? 'Overdrive surge active' : surgeReady ? 'Activate overdrive surge' : `Surge charging ${Math.floor(surgeCharge * 100)}%`}
      onClick={() => game.triggerSurge()}>
      <i className="surge-fill" style={{ transform: `scaleX(${Math.max(0, Math.min(1, fill))})` }} />
      <Icon name="bolt" />
      <span>{surging ? `x${SURGE_MULT} SURGE` : surgeReady ? 'SURGE [F]' : `SURGE ${Math.floor(surgeCharge * 100)}%`}</span>
    </button>
  );
}

const tabNames: Record<Tab, string> = { gears: 'Gears', tools: 'Tools', mine: 'Mine', machines: 'Machines' };

function Toolbar({ game }: { game: Game }) {
  const { running, network, elapsed, continuous, tab } = game;
  const status = running ? 'active' : network.linked ? 'ready' : '';
  const list = items.filter(item => item.kind === tab);
  const hotkey = (id: number, index: number) => id === SELL ? 'X' : String(index + 1);
  return (
    <div className="controls absolute flex items-end justify-center">
      <button className="panel upgrades control flex flex-col items-center justify-center" title="Upgrades (U)" onClick={() => game.open('upgrades')}>
        <Rivets />
        <Icon name="upgrade" />
        <span>Upgrades</span>
      </button>
      <div className="rack-wrap relative flex flex-col">
        <div className="tabs flex" role="tablist" aria-label="Part category">
          {TABS.map(name => (
            <button key={name} role="tab" aria-selected={tab === name} className={`tab ${name}-tab ${tab === name ? 'on' : ''}`}
              title={`${tabNames[name]!} (Q for next)`} onClick={() => game.setTab(name)}>
              {tabNames[name]!}
            </button>
          ))}
        </div>
        <div className="rack panel flex items-center" role="group" aria-label="Gear shop and tools">
          {list.map((item, index) => <Tool key={item.id} game={game} id={item.id} hotkey={hotkey(item.id, index)} />)}
          <Tool game={game} id={SELL} hotkey="X" />
        </div>
      </div>
      <SurgeButton game={game} />
      <button className={`spin control panel flex items-center justify-center ${status}`}
        title={running ? 'Stop spinning (Space)' : 'Start spinning (Space)'} onClick={() => game.spin()}>
        <Rivets />
        {running ? <i className="stop-icon" /> : <Icon name="arrow" />}
        <span>{running ? 'STOP' : 'SPIN'}</span>
        {running && !continuous && <i className="timer"><i style={{ transform: `scaleX(${Math.max(0, 1 - elapsed / CYCLE)})` }} /></i>}
      </button>
    </div>
  );
}

function Upgrades({ game }: { game: Game }) {
  const { network } = game;
  return (
    <>
      <div className="workshop-summary flex items-center justify-between">
        <span>
          Top speed: <em>{rpmText(game.target)} RPM</em>
          {network.linked && Math.abs(network.speedMult - 1) > 0.005 && (
            <span className="summary-mult"> (x{network.speedMult.toFixed(2)})</span>
          )}
          {game.floors > 1 && (
            <span className="summary-mult"> · {game.linkedFloors}/{game.floors} drive, {money(network.torque)} torque</span>
          )}
        </span>
        <span className="flex items-center gap-2"><Icon name="coin" />{money(game.cash)}</span>
      </div>
      {UPGRADE_ORDER.map(i => {
        const u = upgrades[i]!;
        const level = game.levels[i]!, full = level >= u.max;
        const cost = game.price(i);
        return (
          <div key={u.name} className="upgrade-row flex items-center">
            {u.item === undefined ? <Icon key={level} name={u.icon} />
              : u.item >= 0 ? <PartIcon key={level} id={u.item} />
              : <CanvasIcon key={level} source={gemIcon()} />}
            <div className="grow">
              <h3>{u.name} <span>{u.max > 1 ? `${level}/${u.max}` : ''}</span></h3>
              <p>
                {full && i === 3 ? 'Continuous spin is active.' : u.description}
                {i === 2 && ` (${network.loops} active)`}
                {i === 4 && ` (cap ${network.heatCap})`}
                {i === 5 && level > 0 && ` (+${level * 12}%)`}
                {i === DEEP && ` (cap ${game.totemCap})`}
                {i === BARRELS && ` (${game.oreCap} stored)`}
              </p>
            </div>
            <button className="buy panel flex items-center justify-center" disabled={!game.canBuy(i)}
              aria-label={full ? `${u.name} complete` : `Buy ${u.name} for ${cost} coins`}
              onClick={() => game.buy(i)}>
              {full ? 'Max' : <><Icon name="bit" />{money(cost)}</>}
            </button>
          </div>
        );
      })}
      <div className="workshop-note text-center">
        {network.linked
          ? `${Math.round(network.torque).toLocaleString('en-US')} torque · Heat ${Math.round(network.heat)}/${network.heatCap} · ${game.coinsPerRpm} coins/s per RPM.`
          : `Reserved for your gear train: ${RESERVE} coins in cash or parts.`}
      </div>
    </>
  );
}

function Market({ game }: { game: Game }) {
  const { ore, oreTotal, oreCap } = game;
  return (
    <>
      <div className="workshop-summary flex items-center justify-between">
        <span>
          Barrels: <em>{oreTotal}/{oreCap}</em>
          {game.spilled > 0 && <span className="summary-mult"> · {money(game.spilled)} spilled</span>}
        </span>
        <span className="flex items-center gap-2"><Icon name="coin" />{money(game.cash)}</span>
      </div>
      {MINERALS.map((mineral, type) => (
        <div key={mineral.name} className="upgrade-row flex items-center">
          <CanvasIcon source={crystalIcon(type)} className="row-icon" />
          <div className="grow">
            <h3>{mineral.name} <span>x{ore[type]!}</span></h3>
            <p>{money(game.mineralPrice(type))} coins each</p>
          </div>
          <button className="buy panel flex items-center justify-center" disabled={ore[type]! < 1} onClick={() => game.sell(type)}
            aria-label={`Sell ${ore[type]!} ${mineral.name} for ${money(ore[type]! * game.mineralPrice(type))} coins`}>
            <Icon name="bit" />{money(ore[type]! * game.mineralPrice(type))}
          </button>
        </div>
      ))}
      <button className="action panel w-full market-sell" disabled={oreTotal < 1} onClick={() => game.sellAll()}>
        Sell everything +{money(game.oreValue)}
      </button>
      <h3 className="market-title">Trade minerals for blueprints</h3>
      {TRADE_ORDER.map(id => {
        const item = items[id]!, owned = game.unlocked[id]!;
        return (
          <div key={id} className="upgrade-row flex items-center">
            <PartIcon id={id} className="row-icon" />
            <div className="grow">
              <h3>{item.name}</h3>
              <p>{item.detail}</p>
            </div>
            <button className="buy panel flex items-center justify-center" disabled={owned || !game.canTrade(id)} onClick={() => game.trade(id)}
              aria-label={owned ? `${item.name} owned` : `Trade ${TRADE[id]!} minerals for ${item.name}`}>
              {owned ? 'Owned' : <><CanvasIcon source={crystalIcon(0)} className="ore" />{TRADE[id]!}</>}
            </button>
          </div>
        );
      })}
      <div className="workshop-note text-center">
        Drills need a powered gear and a barrel in reach. Minerals mined without one are spilled for good.
      </div>
    </>
  );
}

function Help({ game }: { game: Game }) {
  return (
    <div className="manual">
      <section className="flex">
        <Icon name="gear1" />
        <div><h3>Connect the gears</h3><p>Select a gear, then click or drag across the slate from the gold drive to the orange inlet. Use tiles that share an edge, not just a corner.</p></div>
      </section>
      <section className="flex">
        <Icon name="tool3" />
        <div><h3>Place plate tools</h3><p>Switch to the <em>Tools</em> tab for machines that push RPM far higher. <em>Pistons</em>, <em>Oilers</em>, and <em>Arc Coils</em> boost nearby gears. <em>Belt Pulleys</em> link across rows or columns. <em>Step-up Boxes</em> multiply RPM when bridged by 2+ powered neighbors.</p></div>
      </section>
      <section className="flex">
        <Icon name="gear2" />
        <div><h3>Build upward</h3><p>Buy <em>floors</em> from the lift drawer on the left (press <em>L</em> or its arrow to hide or show it). Each floor has its own <em>drive gear</em> (left) and <em>tower gear</em> (right); link them to switch that floor on. Connected floors all drive the <em>same tower</em> and their torque stacks — the lift shows each floor's share, and a green light means it is wired. Tools, drills and totems only work on their own floor.</p></div>
      </section>
      <section className="flex">
        <PartIcon id={TOTEM} className="row-icon" />
        <div><h3>Mine minerals</h3><p><em>Totems</em> grow minerals on the slate around them. A <em>Rock drill</em> touching a powered gear mines every totem in its 3x3 while you spin, but it needs an <em>Ore barrel</em> in reach or the minerals are spilled. Sell them in the <em>Market</em>, or trade them for richer totems and machines.</p></div>
      </section>
      <section className="flex">
        <Icon name="flame" />
        <div><h3>Heat &amp; Surge</h3><p>Running at <em>60–100% heat</em> superheats the rig for up to +25% RPM; over 100% throttles it, so add <em>Oil Drippers</em> or <em>Radiator fins</em>. While spinning, charge builds for a <em>SURGE</em> burst (x{SURGE_MULT} RPM).</p></div>
      </section>
      <section className="flex">
        <Icon name="upgrade" />
        <div><h3>Rebuild and upgrade</h3><p>{game.continuous ? 'Your flywheel keeps spinning until you stop it.' : 'Each spin lasts 12 seconds.'} Replace parts by paying the difference, or right-click / Remove for a full refund.</p></div>
      </section>
      <p className="keys">1-5 Slot &nbsp; 6-0 Plate tools &nbsp; Q Tab &nbsp; , . Floors &nbsp; L Lift &nbsp; X Remove &nbsp; Space Spin &nbsp; F Surge &nbsp; B Market</p>
      <button className="panel action w-full" onClick={() => { game.open(null); if (!game.floorLinked) game.guidePath(); }}>
        {game.floorLinked ? 'Back to the forge' : 'Show a path on this floor'}
      </button>
    </div>
  );
}

const settings: [Pref, string][] = [['sound', 'Sound effects'], ['effects', 'Sparks and particles'], ['motion', 'Extra motion']];

function Settings({ game }: { game: Game }) {
  return (
    <div className="settings">
      {settings.map(([id, label]) => (
        <button key={id} className="toggle flex w-full items-center justify-between" role="switch" aria-checked={game.prefs[id]!}
          onClick={() => game.toggle(id)}>{label}<span>{game.prefs[id]! ? 'On' : 'Off'}</span></button>
      ))}
      <div className="save-details text-center">
        <p>Best speed: <em>{rpmText(game.record)} RPM</em></p>
        <p>Floors built: <em>{game.floors}/{MAX_FLOORS}</em> · driving: <em>{game.linkedFloors}</em></p>
        <p>Minerals sold: <em>{money(game.sold)}</em></p>
        <p>Progress saves automatically on this device.</p>
      </div>
      <button className="panel action w-full" onClick={() => game.open(null)}>Resume</button>
      <button className="delete-save block mx-auto" onClick={() => game.open('reset')}>Reset progress</button>
    </div>
  );
}

const titles: Record<Panel, string> = { settings: 'Settings', upgrades: 'Upgrades', help: 'How to play', reset: 'Reset progress?', market: 'Mineral market' };

function GameDialog({ game, panel }: { game: Game; panel: Panel }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = dialog.current!;
    d.showModal();
    return () => d.close();
  }, []);
  const close = () => game.open(panel === 'reset' ? 'settings' : null);
  return (
    <dialog ref={dialog} aria-labelledby="dialog-title" className={`dialog panel ${panel}`}
      onCancel={e => { e.preventDefault(); close(); }} onClick={e => {
        const bounds = e.currentTarget.getBoundingClientRect();
        if (e.target === e.currentTarget && (e.clientX < bounds.left || e.clientX > bounds.right || e.clientY < bounds.top || e.clientY > bounds.bottom)) close();
      }}>
      <header className="flex items-center justify-between">
        <h2 id="dialog-title">{titles[panel]!}</h2>
        <button aria-label="Close" className="panel square" onClick={close}><Icon name="cross" /></button>
      </header>
      {/* The riveted housing stays fixed while only this inner body scrolls, so
          content never slides out from under the panel border. */}
      <div className="dialog-body">
        {panel === 'upgrades' && <Upgrades game={game} />}
        {panel === 'market' && <Market game={game} />}
        {panel === 'help' && <Help game={game} />}
        {panel === 'settings' && <Settings game={game} />}
        {panel === 'reset' && <div className="confirmation">
          <p>This will erase every floor, gear, tool, coin, mineral, upgrade and speed record. It cannot be undone.</p>
          <div className="flex gap-3">
            <button className="action panel grow" onClick={close}>Cancel</button>
            <button className="action danger panel grow" onClick={() => game.reset()}>Reset game</button>
          </div>
        </div>}
      </div>
    </dialog>
  );
}

export default function App() {
  const { game, canvas } = useFoundry();
  return (
    <main className={`game isolate relative w-full overflow-hidden select-none ${game.prefs.motion ? '' : 'still'}`}>
      <canvas ref={canvas} className="absolute inset-0 h-full w-full touch-none" tabIndex={0}
        aria-label="Gearspire. Seven by seven workbenches on stacked floors. On each floor, place gears and tools between the left drive gear and the right tower gear. Arrow keys select a tile. Enter places, Delete removes, Space spins, F triggers surge, comma and period switch floors." />
      <Readout game={game} />
      <UtilityButtons game={game} />
      <FloorRail
        game={game}
        open={game.liftOpen}
        floor={game.floor}
        floors={game.floors}
        running={game.running}
        canBuild={game.canBuyFloor()}
        network={game.network}
      />
      <Toolbar game={game} />
      {game.panel && <GameDialog game={game} panel={game.panel} />}
    </main>
  );
}
