"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useTranslation } from "react-i18next";
import { i18n, savedLanguage, saveLanguage, type Language } from "@/lib/i18n";
import { ArrowLeft, ArrowRight, Check, ChevronLeft, ChevronRight, Moon, RotateCcw, Sun } from "lucide-react";
import { motion, MotionConfig, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { FillingPump, MixedLiquid } from "@/components/filling-pump";
import { BottleLabel } from "@/components/bottle-label";
import { FullscreenButton } from "@/components/fullscreen-button";
import type { Essence } from "@/lib/catalog";
import { formatAED, toToman } from "@/lib/prices";
import glasses from "@/data/glasses.json";

const percentages = [15, 20, 30, 40, 50];
const palette = [
  { name: "clear", hex: null },
  { name: "green", hex: "#309967" },
  { name: "red", hex: "#d33943" },
  { name: "black", hex: "#202023" },
  { name: "blue", hex: "#3274d8" },
  { name: "purple", hex: "#8950bf" },
  { name: "pink", hex: "#ed75a1" },
  { name: "orange", hex: "#f58232" },
  { name: "yellow", hex: "#f4ce37" },
];
const crystalIndex = glasses.findIndex((glass) => glass.size === 30);
const subscribe = () => () => {};
const serverPreference = () => null;
const themeKey = "perfume-maker.theme";
const themes = { light: Sun, dark: Moon };
type Theme = keyof typeof themes;

function savedTheme(): Theme {
  try {
    return localStorage.getItem(themeKey) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

export default function PerfumeMaker({ essences }: { essences: Essence[] }) {
  const saved = useSyncExternalStore(subscribe, savedLanguage, serverPreference);
  const storedTheme = useSyncExternalStore(subscribe, savedTheme, serverPreference);
  const [themeChoice, setThemeChoice] = useState<Theme>();
  const theme = themeChoice ?? storedTheme ?? "light";
  const [choice, setChoice] = useState<Language>();
  const language = choice ?? saved ?? "en";
  const { t } = useTranslation(undefined, { i18n, lng: language });
  const rtl = language === "fa";
  const direction = rtl ? "rtl" : "ltr";
  const locale = rtl ? "fa-IR" : "en-US";
  const number = new Intl.NumberFormat(locale).format;
  const percent = new Intl.NumberFormat(locale, { style: "percent" }).format;
  const ml = (value: number) => t("ml", { value: number(value) });
  const ratio = (value: number, amount: number) => `${percent(value / 100)} · ${ml(amount)}`;
  const steps = t("steps", { returnObjects: true }) as string[];
  const [step, setStep] = useState(0);
  const [glassIndex, setGlassIndex] = useState(crystalIndex);
  const [essenceIndex, setEssenceIndex] = useState(0);
  const [amountIndex, setAmountIndex] = useState(percentages.length - 1);
  const [color, setColor] = useState(palette[0]);
  const [replay, setReplay] = useState(0);
  const [addingFixator, setAddingFixator] = useState(false);
  const [customName, setCustomName] = useState<string | null>(null);
  const choosingLanguage = step === 0;
  const choosingEssence = step === 1;
  const choosingGlass = step === 2;
  const blending = step === 3;
  const labeling = step === 4;
  const done = step === 5;
  const carousel = choosingEssence || choosingGlass;
  const pumping = choosingEssence || blending;
  const glass = glasses[step < 2 ? crystalIndex : glassIndex];
  const percentage = choosingEssence ? 50 : percentages[amountIndex];
  const volume = (glass.size * percentage) / 100;
  const fixatorVolume = (glass.size * (100 - percentage)) / 100;
  const essence = essences[essenceIndex];
  const unitPrice = (item: typeof essence) => rtl ? item.pricePerMlRial : item.pricePerMlFils;
  const glassPrice = rtl ? glass.priceRial : glass.priceFils;
  const total = glassPrice + Math.round(glass.size * percentage * unitPrice(essence) / 100);
  const tomanAmount = (rials: number) => number(toToman(rials)).replaceAll("٬", ",");
  const aedAmount = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format;
  const totalRow = (
    <div className="total-price mt-3 flex items-center justify-between border-t border-border pt-3 text-base font-bold">
      <span>{t("total")}</span>
      <output aria-label={t("total")} className="text-xl whitespace-nowrap">
        {rtl ? (
          <><bdi dir="ltr">{tomanAmount(total)}</bdi> {t("toman")}</>
        ) : formatAED(total)}
      </output>
    </div>
  );
  const scentName = (item: Essence) => language === "fa" ? item.nameFa : item.nameEn;
  const scent = scentName(essence);
  const name = customName ?? scent;
  const options = choosingGlass ? glasses : essences;
  const index = choosingGlass ? glassIndex : essenceIndex;
  const setIndex = choosingGlass ? setGlassIndex : setEssenceIndex;
  const selected = useRef<HTMLButtonElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = direction;
  }, [direction, language]);

  useEffect(() => {
    selected.current?.scrollIntoView({
      block: "nearest",
      inline: "center",
      behavior: reducedMotion ? "instant" : "smooth",
    });
  }, [step, index, reducedMotion, language]);

  function move(direction: number) {
    if (!carousel) return;
    setIndex((current) => (current + direction + options.length) % options.length);
  }

  return (
    <MotionConfig reducedMotion="user">
      <main
        data-theme={theme}
        lang={language}
        dir={direction}
        onKeyDown={(event) => {
          if (event.defaultPrevented) return;
          if (event.key === "ArrowLeft") move(rtl ? 1 : -1);
          if (event.key === "ArrowRight") move(rtl ? -1 : 1);
        }}
      >
        <ol className="steps" aria-label={t("progress")}>
          {steps.map((label, i) => (
            <li key={label} aria-current={i === step ? "step" : undefined}>
                <span aria-hidden>{done || i < step ? <Check size={17} /> : number(i + 1)}</span>
              {label}
            </li>
          ))}
        </ol>

        <div className="heading">
          <h1 aria-live="polite">{t(`headings.${step}`)}</h1>
          {choosingLanguage && (
            <p lang={rtl ? "en" : "fa"} dir={rtl ? "ltr" : "rtl"}>
              {t("headings.0", { lng: rtl ? "en" : "fa" })}
            </p>
          )}
          {choosingLanguage && (
            <p lang="fa" dir="rtl">{t("tagline", { lng: "fa" })}</p>
          )}
        </div>

        <section className="preview" aria-label={t("preview")}>
          <div className="halo" aria-hidden>
            <i /><i /><i /><i />
          </div>
          <motion.div
            className={carousel ? "swipe" : "swipe stationary"}
            onPanEnd={(_, { offset }) => {
              if (Math.abs(offset.x) > Math.max(36, Math.abs(offset.y))) {
                move((offset.x < 0 ? 1 : -1) * (rtl ? -1 : 1));
              }
            }}
          >
            <div className="bottle" data-aspect={glass.aspect} aria-live="polite" style={{ aspectRatio: glass.aspect }}>
              <motion.div
                key={glass.size}
                className="relative size-full"
                initial={{ scale: 0.82, opacity: 0.4, rotate: -5 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 220, damping: 20 }}
              >
                <Image
                  src={`/images/${glass.size}ml.png`}
                  alt={t(choosingLanguage || choosingGlass ? "bottle" : pumping ? "bottleEssence" : "bottleFull", { size: ml(glass.size), name: scent })}
                  fill
                  unoptimized
                  loading="eager"
                  draggable={false}
                  className="object-contain"
                  style={{
                    clipPath: pumping ? `inset(${glass.neck}% 0 0)` : undefined,
                    translate: glass.size === 100 ? "-2.5% 0" : undefined,
                  }}
                />
                {pumping && (
                  <FillingPump
                    key={`${step}-${essence.nameEn}-${replay}-${addingFixator}`}
                    onMixed={addingFixator ? () => {
                      setAddingFixator(false);
                      setStep(4);
                    } : undefined}
                    glass={glass}
                    percentage={percentage}
                    color={choosingEssence ? null : color.hex}
                  />
                )}
                {(labeling || done) && (
                  <>
                    <MixedLiquid glass={glass} color={color.hex} percentage={percentage} />
                    <BottleLabel glass={glass} name={name.trim()} />
                  </>
                )}
              </motion.div>
            </div>
          </motion.div>
          {carousel && [-1, 1].map((direction) => (
            <Button
              key={direction}
              size="icon"
              variant="outline"
              className="relative"
              aria-label={t(`${direction < 0 ? "previous" : "next"}${choosingGlass ? "Glass" : "Essence"}`)}
              onClick={() => move(direction)}
            >
              {direction < 0 ? <ChevronLeft /> : <ChevronRight />}
            </Button>
          ))}
        </section>

        {labeling && (
          <form
            id="label-form"
            className="label-form"
            onSubmit={(event) => {
              event.preventDefault();
              if (name.trim()) setStep(5);
            }}
          >
            <label htmlFor="perfume-name">{t("label")}</label>
            <span dir="ltr">{number(name.length)}/{number(32)}</span>
            <input
              id="perfume-name"
              placeholder={t("placeholder")}
              value={name}
              onChange={(event) => setCustomName(event.target.value)}
              maxLength={32}
              enterKeyHint="next"
              dir="auto"
              required
            />
          </form>
        )}
        {done && (
          <section className="blend" aria-label={t("contents")}>
            <div className="flex items-center justify-between font-bold">
              <h2 className="wrap-anywhere" dir="auto">{name.trim()}</h2>
            </div>
            <dl>
              <div>
                <dt>{t("essenceName", { name: scent })}</dt>
                <dd>{ml(volume)}</dd>
              </div>
              <div>
                <dt>{t("fixator")}</dt>
                <dd>{ml(fixatorVolume)}</dd>
              </div>
              <div>
                <dt>{t("color")}</dt>
                <dd>{t(`colors.${color.name}`)}</dd>
              </div>
              <div>
                <dt>{t("bottleType")}</dt>
                <dd>{ml(glass.size)}</dd>
              </div>
            </dl>
            {totalRow}
          </section>
        )}
        {carousel && (
        <div className={choosingGlass ? "choices" : "choices essences"} role="group" aria-label={t(choosingGlass ? "glassSize" : "essence")}>
          {options.map((option, i) => (
            <Button
              key={"size" in option ? option.size : option.nameEn}
              ref={i === index ? selected : undefined}
              variant="outline"
              aria-pressed={i === index}
              onClick={() => {
                if (!choosingGlass && i === index) setReplay((n) => n + 1);
                setIndex(i);
              }}
              className="choice"
            >
              {"size" in option ? (
                <>
                  <span className="relative w-full min-h-0 flex-1">
                    <Image
                      src={`/images/${option.size}ml.png`}
                      alt=""
                      fill
                      unoptimized
                      draggable={false}
                      className="object-contain"
                    />
                  </span>
                  {ml(option.size)}
                </>
              ) : (
                <>
                  <span className="max-w-full whitespace-normal wrap-anywhere leading-tight">{scentName(option)}</span>
                  <span className="essence-price">
                    <bdi dir="ltr">{rtl ? tomanAmount(option.pricePerMlRial) : aedAmount(option.pricePerMlFils / 100)}</bdi>
                    <small>{t("unitPrice")}</small>
                  </span>
                </>
              )}
              {choosingGlass && i === index && (
                <motion.span
                  className="selected"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                >
                  <Check size={13} strokeWidth={3} />
                </motion.span>
              )}
            </Button>
          ))}
        </div>
        )}
        {blending && (
          <section className="amount" inert={addingFixator} aria-label={t("amount")} onKeyDown={(event) => event.stopPropagation()}>
            <div className="flex justify-between font-semibold">
              {t("amount")}
              <output>{ratio(percentage, volume)}</output>
            </div>
            <Slider
              dir={direction}
              aria-label={t("percentage")}
              aria-valuetext={ratio(percentage, volume)}
              min={0}
              max={percentages.length - 1}
              step={1}
              value={[amountIndex]}
              onValueChange={([i]) => setAmountIndex(i)}
            />
            <div className="ticks">
              {percentages.map((value, i) => (
                <button
                  type="button"
                  key={value}
                  aria-pressed={i === amountIndex}
                  onClick={() => setAmountIndex(i)}
                >
                  {percent(value / 100)}
                </button>
              ))}
            </div>
            <div className="color-heading">
              <span>{t("color")}</span>
              <output>{t(`colors.${color.name}`)}</output>
            </div>
            <div className="swatches" role="group" aria-label={t("color")}>
              {palette.map((item) => (
                <button
                  type="button"
                  key={item.name}
                  aria-label={t(`colors.${item.name}`)}
                  aria-pressed={color === item}
                  style={{ backgroundColor: item.hex ?? "white" }}
                  onClick={() => setColor(item)}
                >
                  {color === item && item.hex && <Check size={19} strokeWidth={3} />}
                </button>
              ))}
            </div>
            {totalRow}
          </section>
        )}
        {choosingLanguage && (
          <div className="flex items-center gap-3">
          <div className="theme-picker" role="group" aria-label={t("appearance")}>
            {(["light", "dark"] as const).map((mode) => {
              const Icon = themes[mode];
              return (
                <Button
                  key={mode}
                  type="button"
                  variant="outline"
                  aria-pressed={theme === mode}
                  onClick={() => {
                    setThemeChoice(mode);
                    try {
                      localStorage.setItem(themeKey, mode);
                    } catch {
                      // WebViews with storage disabled keep the theme in memory.
                    }
                  }}
                >
                  <Icon size={17} /> {t(mode)}
                </Button>
              );
            })}
          </div>
          <FullscreenButton label={t("fullscreen")} error={t("fullscreenError")} />
          </div>
        )}
        <div className="actions">
          {choosingLanguage ? (
            (["en", "fa"] as const).map((lng) => (
              <Button
                key={lng}
                className="flex-1"
                lang={lng}
                dir={i18n.dir(lng)}
                variant={lng === language ? "default" : "outline"}
                onClick={() => {
                  setChoice(lng);
                  saveLanguage(lng);
                  setStep(1);
                }}
              >
                {t("language", { lng })} <ArrowRight size={18} />
              </Button>
            ))
          ) : (
            <>
            <Button variant="outline" disabled={addingFixator} onClick={() => setStep(step - 1)}>
              <ArrowLeft size={18} /> {t(done ? "edit" : "back")}
            </Button>
          {done ? (
            <Button onClick={() => {
              setCustomName(null);
              setGlassIndex(crystalIndex);
              setEssenceIndex(0);
              setAmountIndex(percentages.length - 1);
              setColor(palette[0]);
              setStep(0);
            }}>
              {t("reset")} <RotateCcw size={17} />
            </Button>
          ) : labeling ? (
            <Button key="review-label" type="submit" form="label-form" disabled={!name.trim()}>
              {t("continue")} <ArrowRight size={18} />
            </Button>
          ) : (
            <Button
              key="continue"
              type="button"
              disabled={addingFixator}
              onClick={() => blending ? setAddingFixator(true) : setStep(step + 1)}
            >
              <span aria-live="polite">{t(addingFixator ? "addingFixator" : "continue")}</span>
              {!addingFixator && <ArrowRight size={18} />}
            </Button>
          )}
            </>
          )}
        </div>
      </main>
    </MotionConfig>
  );
}
