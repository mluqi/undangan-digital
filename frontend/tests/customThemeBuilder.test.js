import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import React from "react";
import ReactDOMServer from "react-dom/server";
import { createServer } from "vite";

const frontendRoot = path.resolve(import.meta.dirname, "..");

let viteServer;
let CustomThemeBuilder;
let DEFAULT_CUSTOM_THEME;
let CUSTOM_THEME_PRESETS;
let getTemplateComponent;
let ToastProvider;
let DraperyPinkTheme;
let MaroonSongketTheme;
let PendopoMerakTheme;
let InvitationMotionProvider;
let resolveMotionConfig;
let resolveSectionDirection;
let getFramerMotionPreset;
let InvitationFloatingControls;
let FullScreenQrModal;

const renderTheme = (props = {}) => {
  const element = React.createElement(
    ToastProvider,
    null,
    React.createElement(CustomThemeBuilder, props),
  );
  return ReactDOMServer.renderToStaticMarkup(element);
};

const makeInvitation = ({
  templateCode = "wedding-custom-test",
  baseLayout = "custom-builder",
  customTheme = {},
  contentOverrides = {},
  defaultOverrides = {},
} = {}) => ({
  template_code: templateCode,
  template: {
    id: 99,
    template_code: templateCode,
    name: "Test Custom Template",
    default_content_json: {
      baseLayout,
      templateEventType: "wedding",
      ...defaultOverrides,
      customTheme: {
        ...customTheme,
        colors: {
          ...DEFAULT_CUSTOM_THEME.colors,
          ...(customTheme.colors || {}),
        },
        typography: {
          ...DEFAULT_CUSTOM_THEME.typography,
          ...(customTheme.typography || {}),
        },
        assets: {
          ...DEFAULT_CUSTOM_THEME.assets,
          ...(customTheme.assets || {}),
        },
        assetPositions: {
          ...DEFAULT_CUSTOM_THEME.assetPositions,
          ...(customTheme.assetPositions || {}),
        },
        animations: {
          ...DEFAULT_CUSTOM_THEME.animations,
          ...(customTheme.animations || {}),
        },
      },
    },
  },
  content_json: {
    eventType: "wedding",
    showSecondEvent: true,
    mempelaiPria: "Arya Bimantara",
    panggilanPria: "Arya",
    mempelaiWanita: "Bella Maharani",
    panggilanWanita: "Bella",
    fotoCover: "/test-hero.jpg",
    fotoPria: "/test-groom.jpg",
    fotoWanita: "/test-bride.jpg",
    rekening: [{ bank: "BCA", nomor: "1234567890", nama: "Arya" }],
    ...contentOverrides,
  },
  rsvps: [
    {
      id: 1,
      guest_name: "Tamu Kehormatan",
      attendance_status: "Hadir",
      message: "Selamat berbahagia!",
    },
  ],
});

describe("Custom Template Builder Suite", () => {
  before(async () => {
    viteServer = await createServer({
      root: frontendRoot,
      logLevel: "error",
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: "custom",
    });

    const builderMod = await viteServer.ssrLoadModule(
      "/src/components/invitation/templates/CustomThemeBuilder.jsx",
    );
    const draperyMod = await viteServer.ssrLoadModule(
      "/src/components/invitation/templates/DraperyPinkTheme.jsx",
    );
    const maroonMod = await viteServer.ssrLoadModule(
      "/src/components/invitation/templates/MaroonSongketTheme.jsx",
    );
    const pendopoMod = await viteServer.ssrLoadModule(
      "/src/components/invitation/templates/PendopoMerakTheme.jsx",
    );
    const motionMod = await viteServer.ssrLoadModule(
      "/src/components/invitation/MotionConfigContext.jsx",
    );
    const registryMod = await viteServer.ssrLoadModule(
      "/src/components/invitation/templateRegistry.js",
    );
    const qrMod = await viteServer.ssrLoadModule(
      "/src/components/invitation/InvitationFloatingControls.jsx",
    );
    const toastMod = await viteServer.ssrLoadModule(
      "/src/components/ui/Toast.jsx",
    );

    CustomThemeBuilder = builderMod.CustomThemeBuilder;
    DEFAULT_CUSTOM_THEME = builderMod.DEFAULT_CUSTOM_THEME;
    CUSTOM_THEME_PRESETS = builderMod.CUSTOM_THEME_PRESETS;
    DraperyPinkTheme = draperyMod.DraperyPinkTheme;
    MaroonSongketTheme = maroonMod.MaroonSongketTheme;
    PendopoMerakTheme = pendopoMod.PendopoMerakTheme;
    InvitationMotionProvider = motionMod.InvitationMotionProvider;
    resolveMotionConfig = motionMod.resolveMotionConfig;
    resolveSectionDirection = motionMod.resolveSectionDirection;
    getFramerMotionPreset = motionMod.getFramerMotionPreset;
    getTemplateComponent = registryMod.getTemplateComponent;
    InvitationFloatingControls = qrMod.InvitationFloatingControls;
    FullScreenQrModal = qrMod.FullScreenQrModal;
    ToastProvider = toastMod.ToastProvider;
  });

  after(async () => {
    if (viteServer) {
      await viteServer.close();
    }
  });

  describe("1. Schema & Presets", () => {
    it("exports DEFAULT_CUSTOM_THEME with all required keys", () => {
      assert.ok(
        ["envelope", "arch-curtain", "cinematic"].includes(
          DEFAULT_CUSTOM_THEME.coverStyle,
        ),
      );
      assert.ok(
        [
          "cameo-overlay",
          "arch",
          "oval",
          "circle",
          "polaroid",
          "rounded",
        ].includes(DEFAULT_CUSTOM_THEME.photoFrameShape),
      );

      const colorKeys = [
        "bgPrimary",
        "bgSecondary",
        "textPrimary",
        "textMuted",
        "accent",
        "buttonBg",
        "buttonText",
      ];
      for (const key of colorKeys) {
        assert.match(DEFAULT_CUSTOM_THEME.colors[key], /^#[0-9a-fA-F]{3,8}$/);
      }

      const fontKeys = ["scriptFont", "headingFont", "bodyFont"];
      for (const key of fontKeys) {
        assert.ok(DEFAULT_CUSTOM_THEME.typography[key]);
      }

      const assetKeys = [
        "coverBgImage",
        "bodyBgImage",
        "envelopeClosedImage",
        "coupleFrameImage",
        "cornerTopLeftImage",
        "bottomPillarImage",
        "floatingAccentImage",
        "headerCalligraphyImage",
        "dividerImage",
        "venueIllustrationImage",
      ];
      for (const key of assetKeys) {
        assert.ok(
          Object.hasOwn(DEFAULT_CUSTOM_THEME.assets, key),
          `Missing assets.${key}`,
        );
        assert.ok(
          Object.hasOwn(DEFAULT_CUSTOM_THEME.assetPositions, key),
          `Missing assetPositions.${key}`,
        );
      }

      const animationKeys = [
        "coverTransition",
        "particleType",
        "particleColor",
        "ornamentMotion",
        "scrollReveal",
        "revealDuration",
      ];
      for (const key of animationKeys) {
        assert.ok(
          Object.hasOwn(DEFAULT_CUSTOM_THEME.animations, key),
          `Missing animations.${key}`,
        );
      }
    });

    it("exports all 4 starter presets in CUSTOM_THEME_PRESETS", () => {
      for (const presetKey of [
        "romantic-cameo",
        "noir-cinematic",
        "royal-gold",
        "botanical-sage",
      ]) {
        const preset = CUSTOM_THEME_PRESETS[presetKey];
        assert.ok(preset, `Preset ${presetKey} should exist`);
        assert.ok(preset.label);
        assert.ok(preset.theme.colors.bgPrimary);
        assert.ok(preset.theme.typography.scriptFont);
      }
    });
  });

  describe("2. Template Registry Routing", () => {
    it("routes custom-builder and unknown DB template codes to CustomThemeBuilder", () => {
      assert.equal(getTemplateComponent("custom-builder"), CustomThemeBuilder);
      assert.equal(
        getTemplateComponent("wedding-pearl-custom-new"),
        CustomThemeBuilder,
      );
    });

    it("keeps built-in themes unless baseLayout overrides to custom-builder", () => {
      assert.notEqual(getTemplateComponent("drapery-pink"), CustomThemeBuilder);
      assert.notEqual(getTemplateComponent("noir-velvet"), CustomThemeBuilder);
      assert.notEqual(getTemplateComponent("mildness"), CustomThemeBuilder);

      assert.equal(
        getTemplateComponent("drapery-pink", {
          template: { default_content_json: { baseLayout: "custom-builder" } },
        }),
        CustomThemeBuilder,
      );
      assert.equal(
        getTemplateComponent("wedding-custom", {
          content_json: { baseLayout: "custom-builder" },
        }),
        CustomThemeBuilder,
      );
    });
  });

  describe("3. Cover Styles, Photo Frames, Colors, Typography & defaultOpened", () => {
    it("renders envelope, arch-curtain, and cinematic cover modes", () => {
      const envHtml = renderTheme({
        invitation: makeInvitation({
          customTheme: {
            coverStyle: "envelope",
            assets: { envelopeClosedImage: "/env-custom.png" },
            assetPositions: { envelopeClosedImage: "center" },
          },
        }),
        isModalView: true,
      });
      assert.match(envHtml, /Ketuk Amplop Untuk Membuka/);
      assert.match(envHtml, /\/env-custom\.png/);

      const archHtml = renderTheme({
        invitation: makeInvitation({
          customTheme: { coverStyle: "arch-curtain" },
        }),
        isModalView: true,
      });
      assert.match(archHtml, /rounded-t-\[110px\]/);
      assert.doesNotMatch(archHtml, /Ketuk Amplop Untuk Membuka/);

      const cinematicHtml = renderTheme({
        invitation: makeInvitation({
          customTheme: { coverStyle: "cinematic" },
        }),
        isModalView: true,
      });
      assert.match(cinematicHtml, /rgba\(10,8,7,0\.88\)/);
    });

    it("renders all 6 photoFrameShape options cleanly", () => {
      const shapeExpectations = {
        "cameo-overlay": /aspect-\[3\/4\]/,
        arch: /rounded-t-\[130px\]/,
        oval: /rounded-full p-2/,
        circle: /w-48 h-48 mx-auto rounded-full/,
        polaroid: /aspect-\[4\/5\]/,
        rounded: /w-52 h-68 mx-auto rounded-3xl/,
      };

      for (const [shape, pattern] of Object.entries(shapeExpectations)) {
        const html = renderTheme({
          invitation: makeInvitation({
            customTheme: { photoFrameShape: shape },
          }),
        });
        assert.match(
          html,
          pattern,
          `Expected markup match for photoFrameShape=${shape}`,
        );
      }
    });

    it("applies custom colors, typography classes, mobile framing, and defaultOpened toggle", () => {
      const commonProps = {
        invitation: makeInvitation({
          customTheme: {
            colors: {
              bgPrimary: "#123456",
              bgSecondary: "#234567",
              accent: "#abcdef",
              buttonBg: "#fedcba",
              buttonText: "#111111",
            },
            typography: {
              scriptFont: "font-amoresa",
              headingFont: "font-cinzel",
              bodyFont: "font-quicksand",
            },
          },
        }),
        isModalView: true,
      };

      const closedHtml = renderTheme({ ...commonProps, defaultOpened: false });
      assert.match(closedHtml, /#123456/);
      assert.match(closedHtml, /#abcdef/);
      assert.match(closedHtml, /font-amoresa/);
      assert.match(closedHtml, /font-cinzel/);
      assert.match(closedHtml, /font-quicksand/);
      assert.match(
        closedHtml,
        /left-1\/2 -translate-x-1\/2 w-full max-w-\[430px\]/,
      );
      assert.match(closedHtml, /opacity-100 translate-y-0 scale-100/);

      const openedHtml = renderTheme({ ...commonProps, defaultOpened: true });
      assert.match(
        openedHtml,
        /-translate-y-full opacity-0 pointer-events-none/,
      );
    });
  });

  describe("4. 4-Option Positions for All 10 PNG Ornament Slots", () => {
    it("coverBgImage supports center, top, bottom, and contain-center", () => {
      const expectations = {
        center:
          /src="\/pos-cover\.png"[^>]*class="[^"]*object-cover object-center/,
        top: /src="\/pos-cover\.png"[^>]*class="[^"]*object-cover object-top/,
        bottom:
          /src="\/pos-cover\.png"[^>]*class="[^"]*object-cover object-bottom/,
        "contain-center":
          /src="\/pos-cover\.png"[^>]*class="[^"]*object-contain object-center/,
      };

      for (const [pos, regex] of Object.entries(expectations)) {
        const html = renderTheme({
          invitation: makeInvitation({
            customTheme: {
              assets: { coverBgImage: "/pos-cover.png" },
              assetPositions: { coverBgImage: pos },
            },
            contentOverrides: { backgroundVideoUrl: "none" },
          }),
        });
        assert.match(html, regex, `coverBgImage=${pos}`);
      }
    });

    it("bodyBgImage supports repeat-y, cover-fixed, top-banner, and tile-all", () => {
      const repeatY = renderTheme({
        invitation: makeInvitation({
          customTheme: {
            assets: { bodyBgImage: "/pos-body.jpg" },
            assetPositions: { bodyBgImage: "repeat-y" },
          },
          contentOverrides: { backgroundVideoUrl: "none" },
        }),
      });
      assert.match(repeatY, /background-repeat:repeat-y/);

      const coverFixed = renderTheme({
        invitation: makeInvitation({
          customTheme: {
            assets: { bodyBgImage: "/pos-body.jpg" },
            assetPositions: { bodyBgImage: "cover-fixed" },
          },
          contentOverrides: { backgroundVideoUrl: "none" },
        }),
        isModalView: true,
      });
      assert.match(
        coverFixed,
        /fixed inset-y-0 left-1\/2 -translate-x-1\/2 w-full max-w-\[430px\] z-0 opacity-75/,
      );
      assert.match(coverFixed, /background-repeat:no-repeat/);

      const topBanner = renderTheme({
        invitation: makeInvitation({
          customTheme: {
            assets: { bodyBgImage: "/pos-body.jpg" },
            assetPositions: { bodyBgImage: "top-banner" },
          },
          contentOverrides: { backgroundVideoUrl: "none" },
        }),
      });
      assert.match(topBanner, /h-\[420px\]/);
      assert.match(topBanner, /background-size:100% auto/);

      const tileAll = renderTheme({
        invitation: makeInvitation({
          customTheme: {
            assets: { bodyBgImage: "/pos-body.jpg" },
            assetPositions: { bodyBgImage: "tile-all" },
          },
          contentOverrides: { backgroundVideoUrl: "none" },
        }),
      });
      assert.match(tileAll, /background-size:260px auto/);
      assert.match(tileAll, /background-repeat:repeat(?!-)/);
    });

    it("envelopeClosedImage supports center, top-curtain, bottom-stage, and full-frame", () => {
      const center = renderTheme({
        invitation: makeInvitation({
          customTheme: {
            coverStyle: "envelope",
            assets: { envelopeClosedImage: "/pos-env.png" },
            assetPositions: { envelopeClosedImage: "center" },
          },
        }),
      });
      assert.match(center, /Ketuk Amplop Untuk Membuka/);

      const topCurtain = renderTheme({
        invitation: makeInvitation({
          customTheme: {
            coverStyle: "envelope",
            assets: { envelopeClosedImage: "/pos-env.png" },
            assetPositions: { envelopeClosedImage: "top-curtain" },
          },
        }),
      });
      assert.match(topCurtain, /max-h-48 object-cover object-top z-10/);

      const bottomStage = renderTheme({
        invitation: makeInvitation({
          customTheme: {
            coverStyle: "envelope",
            assets: { envelopeClosedImage: "/pos-env.png" },
            assetPositions: { envelopeClosedImage: "bottom-stage" },
          },
        }),
      });
      assert.match(bottomStage, /max-h-56 object-contain object-bottom z-10/);

      const fullFrame = renderTheme({
        invitation: makeInvitation({
          customTheme: {
            coverStyle: "envelope",
            assets: { envelopeClosedImage: "/pos-env.png" },
            assetPositions: { envelopeClosedImage: "full-frame" },
          },
        }),
      });
      assert.match(
        fullFrame,
        /src="\/pos-env\.png"[^>]*inset-0 w-full h-full object-contain z-10/,
      );
    });

    it("coupleFrameImage supports couple-only, couple-and-hero, couple-and-cover, and all-photos", () => {
      const countFrames = (pos) => {
        const html = renderTheme({
          invitation: makeInvitation({
            customTheme: {
              coverStyle: "arch-curtain",
              photoFrameShape: "cameo-overlay",
              assets: { coupleFrameImage: "/pos-frame.png" },
              assetPositions: { coupleFrameImage: pos },
            },
          }),
        });
        return (html.match(/src="\/pos-frame\.png"/g) || []).length;
      };

      assert.equal(countFrames("couple-only"), 2);
      assert.equal(countFrames("couple-and-hero"), 3);
      assert.equal(countFrames("couple-and-cover"), 3);
      assert.equal(countFrames("all-photos"), 4);
    });

    it("cornerTopLeftImage supports top-corners, top-both, top-left-only, and top-right-only", () => {
      const renderCorners = (pos) =>
        renderTheme({
          invitation: makeInvitation({
            customTheme: {
              assets: {
                cornerTopLeftImage: "/pos-corner.png",
                bottomPillarImage: "",
                floatingAccentImage: "",
              },
              assetPositions: { cornerTopLeftImage: pos },
            },
          }),
        });

      const corners = renderCorners("top-corners");
      assert.equal((corners.match(/src="\/pos-corner\.png"/g) || []).length, 2);
      assert.match(corners, /-top-6 -left-6/);
      assert.match(corners, /-top-4 -right-6/);

      const both = renderCorners("top-both");
      assert.equal((both.match(/src="\/pos-corner\.png"/g) || []).length, 4);

      const leftOnly = renderCorners("top-left-only");
      assert.equal(
        (leftOnly.match(/src="\/pos-corner\.png"/g) || []).length,
        2,
      );
      assert.doesNotMatch(leftOnly, /-scale-x-100/);

      const rightOnly = renderCorners("top-right-only");
      assert.equal(
        (rightOnly.match(/src="\/pos-corner\.png"/g) || []).length,
        2,
      );
      assert.doesNotMatch(rightOnly, /-top-[46] -left-6/);
    });

    it("bottomPillarImage supports bottom-center, bottom-corners, bottom-left, and bottom-right", () => {
      const renderPillar = (pos) =>
        renderTheme({
          invitation: makeInvitation({
            customTheme: {
              assets: {
                bottomPillarImage: "/pos-pillar.png",
                cornerTopLeftImage: "",
                floatingAccentImage: "",
              },
              assetPositions: { bottomPillarImage: pos },
            },
          }),
        });

      const center = renderPillar("bottom-center");
      assert.equal((center.match(/src="\/pos-pillar\.png"/g) || []).length, 1);
      assert.match(center, /mx-auto w-56 h-auto/);

      const corners = renderPillar("bottom-corners");
      assert.equal((corners.match(/src="\/pos-pillar\.png"/g) || []).length, 4);

      const left = renderPillar("bottom-left");
      assert.equal((left.match(/src="\/pos-pillar\.png"/g) || []).length, 2);
      assert.match(left, /-bottom-[34] -left-6/);
      assert.doesNotMatch(left, /-bottom-[34] -right-6/);

      const right = renderPillar("bottom-right");
      assert.equal((right.match(/src="\/pos-pillar\.png"/g) || []).length, 2);
      assert.match(right, /-bottom-[34] -right-6/);
      assert.doesNotMatch(right, /-bottom-[34] -left-6/);
    });

    it("floatingAccentImage supports all 4 corner positions on portraits & cover", () => {
      const cornerRegexes = {
        "bottom-right": /-bottom-2 -right-2/,
        "top-right": /-top-3 -right-2/,
        "top-left": /-top-3 -left-2 -scale-x-100/,
        "bottom-left": /-bottom-2 -left-2 -scale-x-100/,
      };

      for (const [pos, regex] of Object.entries(cornerRegexes)) {
        const html = renderTheme({
          invitation: makeInvitation({
            customTheme: {
              photoFrameShape: "oval",
              assets: { floatingAccentImage: "/pos-butter.gif" },
              assetPositions: { floatingAccentImage: pos },
            },
          }),
        });
        assert.match(html, regex, `floatingAccentImage=${pos}`);
      }
    });

    it("headerCalligraphyImage supports above-greeting, above-hero-photo, cover-top, and above-couple", () => {
      const renderHeader = (pos) =>
        renderTheme({
          invitation: makeInvitation({
            customTheme: {
              assets: { headerCalligraphyImage: "/pos-bismillah.png" },
              assetPositions: { headerCalligraphyImage: pos },
            },
          }),
          isModalView: true,
        });

      const aboveGreeting = renderHeader("above-greeting");
      assert.equal(
        (aboveGreeting.match(/src="\/pos-bismillah\.png"/g) || []).length,
        1,
      );
      assert.ok(aboveGreeting.indexOf('src="/test-hero.jpg"') !== -1);
      assert.ok(
        aboveGreeting.indexOf('src="/test-hero.jpg"') <
          aboveGreeting.indexOf('src="/pos-bismillah.png"'),
      );

      const aboveHero = renderHeader("above-hero-photo");
      assert.equal(
        (aboveHero.match(/src="\/pos-bismillah\.png"/g) || []).length,
        1,
      );
      assert.ok(aboveHero.indexOf('src="/pos-bismillah.png"') !== -1);
      assert.ok(
        aboveHero.indexOf('src="/pos-bismillah.png"') <
          aboveHero.indexOf('src="/test-hero.jpg"'),
      );

      const coverTop = renderHeader("cover-top");
      assert.equal(
        (coverTop.match(/src="\/pos-bismillah\.png"/g) || []).length,
        2,
      );

      const aboveCouple = renderHeader("above-couple");
      assert.equal(
        (aboveCouple.match(/src="\/pos-bismillah\.png"/g) || []).length,
        1,
      );
      assert.ok(
        aboveCouple.indexOf("Mempelai Berbahagia") >
          aboveCouple.indexOf('src="/pos-bismillah.png"'),
      );
      assert.ok(
        aboveCouple.indexOf('src="/pos-bismillah.png"') >
          aboveCouple.indexOf('src="/test-hero.jpg"'),
      );
    });

    it("dividerImage supports between-events, all-sections, couple-and-events, and top-and-bottom", () => {
      const countDividers = (pos) => {
        const html = renderTheme({
          invitation: makeInvitation({
            customTheme: {
              assets: { dividerImage: "/pos-div.png" },
              assetPositions: { dividerImage: pos },
            },
          }),
        });
        return (html.match(/src="\/pos-div\.png"/g) || []).length;
      };

      assert.equal(countDividers("between-events"), 1);
      assert.equal(countDividers("couple-and-events"), 2);
      assert.equal(countDividers("top-and-bottom"), 2);
      assert.ok(countDividers("all-sections") >= 5);
    });

    it("venueIllustrationImage supports above-title, below-countdown, inside-event-card, and below-events", () => {
      const renderVenue = (pos) =>
        renderTheme({
          invitation: makeInvitation({
            customTheme: {
              assets: { venueIllustrationImage: "/pos-venue.png" },
              assetPositions: { venueIllustrationImage: pos },
            },
          }),
          isModalView: true,
        });

      const aboveTitle = renderVenue("above-title");
      assert.ok(aboveTitle.indexOf('src="/pos-venue.png"') !== -1);
      assert.ok(
        aboveTitle.indexOf('src="/pos-venue.png"') <
          aboveTitle.indexOf("Save The Date"),
      );

      const belowCountdown = renderVenue("below-countdown");
      assert.ok(belowCountdown.indexOf('src="/pos-venue.png"') !== -1);
      assert.ok(
        belowCountdown.indexOf("Detik") <
          belowCountdown.indexOf('src="/pos-venue.png"'),
      );
      assert.ok(
        belowCountdown.indexOf('src="/pos-venue.png"') <
          belowCountdown.indexOf("Google Maps"),
      );

      const insideCard = renderVenue("inside-event-card");
      assert.match(
        insideCard,
        /src="\/pos-venue\.png"[^>]*class="[^"]*w-40 h-auto/,
      );

      const belowEvents = renderVenue("below-events");
      assert.ok(belowEvents.indexOf('src="/pos-venue.png"') !== -1);
      assert.ok(
        belowEvents.lastIndexOf("Google Maps") <
          belowEvents.indexOf('src="/pos-venue.png"'),
      );
      assert.ok(
        belowEvents.indexOf('src="/pos-venue.png"') <
          belowEvents.indexOf("Tampilkan Kartu QR Tamu"),
      );
    });
  });

  describe("5. Media (MP3 Audio, Videos) & Multi-Event Mode", () => {
    it("renders uploaded MP3 musicUrl, background video, and YouTube Shorts embed", () => {
      const html = renderTheme({
        invitation: makeInvitation({
          defaultOverrides: {
            musicUrl:
              "https://api.tamuva.test/uploads/templates/music/romantic.mp3",
            musicTitle: "Romantic Song",
            backgroundVideoUrl:
              "https://api.tamuva.test/uploads/templates/video/bg.mp4",
            preweddingVideoUrl: "https://www.youtube.com/shorts/abc123XYZ00",
          },
        }),
        defaultOpened: true,
      });

      assert.match(
        html,
        /src="https:\/\/api\.tamuva\.test\/uploads\/templates\/music\/romantic\.mp3"/,
      );
      assert.match(
        html,
        /src="https:\/\/api\.tamuva\.test\/uploads\/templates\/video\/bg\.mp4"/,
      );
      assert.match(html, /https:\/\/www\.youtube\.com\/embed\/abc123XYZ00/);
    });

    it("adapts cleanly for single-person birthday event", () => {
      const html = renderTheme({
        invitation: makeInvitation({
          contentOverrides: {
            eventType: "birthday",
            showSecondEvent: false,
            mempelaiPria: "Clara Putri Maharani",
            panggilanPria: "Clara",
            mempelaiWanita: "",
            panggilanWanita: "",
          },
        }),
      });

      assert.match(html, /Clara/);
      assert.doesNotMatch(html, /Kedua Mempelai/);
    });
  });

  describe("6. Opening Video Transition, Gate Curtains, Intimate Tier & Builder Enhancements", () => {
    it("exports forest-opening-video preset mapped to intimate (Undangan Saja) & /videos/forest-intro.mp4", () => {
      const preset = CUSTOM_THEME_PRESETS["forest-opening-video"];
      assert.ok(preset);
      assert.equal(
        preset.defaultContentPatch.introVideoUrl,
        "/videos/forest-intro.mp4",
      );
      assert.equal(preset.defaultContentPatch.packageTier, "intimate");
      assert.equal(preset.defaultContentPatch.showQr, false);
      assert.equal(preset.theme.coverStyle, "gate-curtain");
      assert.equal(preset.theme.cardStyle, "glass");
    });

    it("renders Opening Video (#t=0.001) and parting gate curtains on cover when introVideoUrl is set", () => {
      const preset = CUSTOM_THEME_PRESETS["forest-opening-video"];
      const html = renderTheme({
        invitation: makeInvitation({
          customTheme: preset.theme,
          defaultOverrides: preset.defaultContentPatch,
        }),
        isModalView: true,
        defaultOpened: false,
      });

      assert.match(html, /src="\/videos\/forest-intro\.mp4#t=0\.001"/);
      assert.match(html, /src="\/images\/forest-foliage-left\.png"/);
      assert.match(html, /src="\/images\/forest-foliage-right\.png"/);
      assert.match(html, /cb-firefly-item/);
      // Intimate tier ("Undangan Saja") hides QR Check-in button by default
      assert.doesNotMatch(html, /Tampilkan Kartu QR Tamu/);
    });

    it("automatically hides QR Check-in when packageTier is intimate even without explicit showQr", () => {
      const html = renderTheme({
        invitation: makeInvitation({
          defaultOverrides: {
            packageTier: "intimate",
          },
        }),
        defaultOpened: true,
      });
      assert.doesNotMatch(html, /Tampilkan Kartu QR Tamu/);
    });

    it("supports carousel gallery layout, glass card style, and section toggles", () => {
      const html = renderTheme({
        invitation: makeInvitation({
          customTheme: {
            cardStyle: "glass",
            galleryStyle: "carousel",
          },
          defaultOverrides: {
            showCountdown: false,
            showLoveStory: false,
            showSeatPlan: true,
            seatPlanImage: "/images/test-seatplan.png",
          },
        }),
        defaultOpened: true,
      });

      assert.match(html, /snap-x snap-mandatory/);
      assert.match(html, /backdrop-blur-md/);
      assert.match(html, /src="\/images\/test-seatplan\.png"/);
      assert.doesNotMatch(html, /Timeline/);
    });

    it("renders all 6 heroLayoutStyle options and all 5 bodyStyleMode options cleanly", () => {
      const heroMatchers = {
        "arch-frame": /rounded-t-\[150px\]/,
        "fullscreen-photo": /cb-hero-fullscreen/,
        "cameo-royal": /cb-hero-cameo/,
        "polaroid-collage": /cb-hero-polaroid/,
        "magazine-split": /cb-hero-magazine/,
        "minimal-typographic": /cb-hero-typographic/,
      };

      for (const [heroStyle, regex] of Object.entries(heroMatchers)) {
        const html = renderTheme({
          invitation: makeInvitation({
            customTheme: { heroLayoutStyle: heroStyle },
          }),
          defaultOpened: true,
        });
        assert.match(
          html,
          regex,
          `Expected heroLayoutStyle=${heroStyle} to match`,
        );
      }

      const photoBackdropHtml = renderTheme({
        invitation: makeInvitation({
          customTheme: { bodyStyleMode: "photo-backdrop" },
          contentOverrides: { backgroundVideoUrl: "none" },
        }),
        defaultOpened: true,
      });
      assert.match(photoBackdropHtml, /cb-photo-backdrop/);

      const slideshowBackdropHtml = renderTheme({
        invitation: makeInvitation({
          customTheme: { bodyStyleMode: "slideshow-backdrop" },
          contentOverrides: { backgroundVideoUrl: "none" },
        }),
        defaultOpened: true,
      });
      assert.match(slideshowBackdropHtml, /cb-slideshow-backdrop/);

      const ornateFrameHtml = renderTheme({
        invitation: makeInvitation({
          customTheme: { bodyStyleMode: "ornate-frame" },
        }),
        defaultOpened: true,
      });
      assert.match(ornateFrameHtml, /cb-ornate-page-frame/);

      const cleanEditorialHtml = renderTheme({
        invitation: makeInvitation({
          customTheme: {
            bodyStyleMode: "clean-editorial",
            assets: { bodyBgImage: "/should-not-render.jpg" },
          },
          contentOverrides: { backgroundVideoUrl: "none" },
        }),
        defaultOpened: true,
      });
      assert.doesNotMatch(cleanEditorialHtml, /should-not-render\.jpg/);
    });
  });

  describe("7. Framer Motion Direction & Duration Config", () => {
    it("resolves direction priority (content_json > default_content_json) and builds directional presets", () => {
      const fromTemplateOnly = resolveMotionConfig({
        template: {
          default_content_json: {
            motionDirection: "right",
            motionDuration: 1.15,
          },
        },
        content_json: {},
      });
      assert.equal(fromTemplateOnly.direction, "right");
      assert.equal(fromTemplateOnly.duration, 1.15);
      assert.equal(fromTemplateOnly.hasCustomDuration, true);

      const overriddenByInvitation = resolveMotionConfig({
        template: {
          default_content_json: {
            motionDirection: "right",
            motionDuration: 1.15,
          },
        },
        content_json: { motionDirection: "left", motionDuration: 0.55 },
      });
      assert.equal(overriddenByInvitation.direction, "left");
      assert.equal(overriddenByInvitation.duration, 0.55);

      assert.deepEqual(
        getFramerMotionPreset({ direction: "left", distance: 64 }).initial,
        {
          opacity: 0,
          x: -77,
        },
      );
      assert.deepEqual(
        getFramerMotionPreset({ direction: "right", distance: 64 }).initial,
        {
          opacity: 0,
          x: 77,
        },
      );
      assert.deepEqual(
        getFramerMotionPreset({ direction: "down", distance: 64 }).initial,
        {
          opacity: 0,
          y: -64,
        },
      );
      assert.deepEqual(
        getFramerMotionPreset({ direction: "up", distance: 64 }).initial,
        {
          opacity: 0,
          y: 64,
        },
      );
      assert.deepEqual(
        getFramerMotionPreset({ direction: "none", distance: 44 }).initial,
        {
          opacity: 0,
        },
      );
    });

    it("renders Framer Motion Reveal attributes across CustomThemeBuilder and built-in themes (DraperyPinkTheme)", () => {
      for (const dir of ["left", "right", "up", "down", "none"]) {
        const customHtml = renderTheme({
          invitation: makeInvitation({
            contentOverrides: { motionDirection: dir },
          }),
          defaultOpened: true,
        });
        assert.match(customHtml, new RegExp(`data-motion-direction="${dir}"`));

        const builtInInv = makeInvitation({
          templateCode: "drapery-pink",
          baseLayout: "drapery-pink",
          contentOverrides: { motionDirection: dir },
        });
        const draperyHtml = ReactDOMServer.renderToStaticMarkup(
          React.createElement(
            ToastProvider,
            null,
            React.createElement(
              InvitationMotionProvider,
              { invitation: builtInInv },
              React.createElement(DraperyPinkTheme, {
                invitation: builtInInv,
                defaultOpened: true,
              }),
            ),
          ),
        );
        assert.match(draperyHtml, new RegExp(`data-motion-direction="${dir}"`));
      }
    });

    it("supports per-component motionSections direction overrides across themes", () => {
      const cfg = resolveMotionConfig({
        template: {
          default_content_json: {
            motionDirection: "up",
            motionSections: {
              hero: "down",
              couple: "left",
              events: "right",
            },
          },
        },
        content_json: {
          motionSections: {
            couple: "right",
            closing: "none",
          },
        },
      });

      assert.equal(resolveSectionDirection(cfg, "hero"), "down");
      assert.equal(resolveSectionDirection(cfg, "couple"), "right");
      assert.equal(resolveSectionDirection(cfg, "events"), "right");
      assert.equal(resolveSectionDirection(cfg, "closing"), "none");
      assert.equal(resolveSectionDirection(cfg, "gallery"), "up");

      const sectionOverrides = {
        hero: "down",
        couple: "left",
        events: "right",
        gallery: "up",
        closing: "none",
      };

      const customHtml = renderTheme({
        invitation: makeInvitation({
          contentOverrides: {
            motionDirection: "up",
            motionSections: sectionOverrides,
          },
        }),
        defaultOpened: true,
      });
      assert.match(
        customHtml,
        /data-motion-section="hero"[^>]*data-motion-direction="down"/,
      );
      assert.match(
        customHtml,
        /data-motion-section="couple"[^>]*data-motion-direction="left"/,
      );
      assert.match(
        customHtml,
        /data-motion-section="events"[^>]*data-motion-direction="right"/,
      );
      assert.match(
        customHtml,
        /data-motion-section="gallery"[^>]*data-motion-direction="up"/,
      );
      assert.match(
        customHtml,
        /data-motion-section="closing"[^>]*data-motion-direction="none"/,
      );

      const draperyInv = makeInvitation({
        templateCode: "drapery-pink",
        baseLayout: "drapery-pink",
        contentOverrides: {
          motionSections: sectionOverrides,
        },
      });
      const draperyHtml = ReactDOMServer.renderToStaticMarkup(
        React.createElement(
          ToastProvider,
          null,
          React.createElement(
            InvitationMotionProvider,
            { invitation: draperyInv },
            React.createElement(DraperyPinkTheme, {
              invitation: draperyInv,
              defaultOpened: true,
            }),
          ),
        ),
      );
      assert.match(
        draperyHtml,
        /data-motion-section="hero"[^>]*data-motion-direction="down"/,
      );
      assert.match(
        draperyHtml,
        /data-motion-section="couple"[^>]*data-motion-direction="left"/,
      );
      assert.match(
        draperyHtml,
        /data-motion-section="events"[^>]*data-motion-direction="right"/,
      );
      assert.match(
        draperyHtml,
        /data-motion-section="closing"[^>]*data-motion-direction="none"/,
      );
    });
  });

  describe("8. MaroonSongketTheme (Cloned & Enhanced Heritage Maroon Edition)", () => {
    it("routes maroon-songket and renders opening video, parallax layers, birds, butterflies, floral PNGs & SAMSKARA branding", () => {
      assert.equal(getTemplateComponent("maroon-songket"), MaroonSongketTheme);
      assert.equal(
        getTemplateComponent("maharani-songket"),
        MaroonSongketTheme,
      );

      const inv = makeInvitation({
        templateCode: "maroon-songket",
        baseLayout: "maroon-songket",
        contentOverrides: {
          alamatKado: "Jl. Layang Gang 7 No. 10, Tegal",
          motionSections: {
            hero: "down",
            couple: "left",
            events: "right",
            stories: "left",
            closing: "up",
          },
        },
      });

      const coverHtml = ReactDOMServer.renderToStaticMarkup(
        React.createElement(
          ToastProvider,
          null,
          React.createElement(
            InvitationMotionProvider,
            { invitation: inv },
            React.createElement(MaroonSongketTheme, {
              invitation: inv,
              guest: { name: "Aprilia Diah Pramesti", category: "VIP", pax: 2 },
              defaultOpened: false,
            }),
          ),
        ),
      );

      assert.match(coverHtml, /src="\/videos\/maroon-songket-opening\.mp4"/);
      assert.match(
        coverHtml,
        /\/images\/maroon-songket\/02-background-teras-full\.png/,
      );
      assert.match(
        coverHtml,
        /\/images\/maroon-songket\/08-frame-bunga-foreground\.png/,
      );
      assert.match(coverHtml, /data-ms-birds="true"/);
      assert.match(coverHtml, /data-ms-butterfly="true"/);
      assert.match(coverHtml, /Buka Undangan/);

      const openedHtml = ReactDOMServer.renderToStaticMarkup(
        React.createElement(
          ToastProvider,
          null,
          React.createElement(
            InvitationMotionProvider,
            { invitation: inv },
            React.createElement(MaroonSongketTheme, {
              invitation: inv,
              guest: { name: "Aprilia Diah Pramesti", category: "VIP", pax: 2 },
              defaultOpened: true,
            }),
          ),
        ),
      );

      assert.match(
        openedHtml,
        /\/images\/maroon-songket\/04-komponen-langit\.png/,
      );
      assert.match(
        openedHtml,
        /\/images\/maroon-songket\/05-komponen-gazebo\.png/,
      );
      assert.match(
        openedHtml,
        /\/images\/maroon-songket\/06-komponen-taman-sawah\.png/,
      );
      assert.match(openedHtml, /\/images\/maroon-songket\/07-stroke-arch\.png/);
      assert.match(
        openedHtml,
        /\/images\/maroon-songket\/08-frame-bunga-foreground\.png/,
      );
      assert.match(openedHtml, /\/images\/maroon-songket\/bunga-01\.png/);
      assert.match(openedHtml, /\/images\/maroon-songket\/bunga-03\.png/);
      assert.match(openedHtml, /data-ms-parallax="-0\.06"/);
      assert.match(openedHtml, /data-ms-parallax="-0\.14"/);
      assert.match(openedHtml, /data-ms-parallax="-0\.22"/);
      assert.match(openedHtml, /data-ms-parallax="-0\.16"/);
      assert.match(openedHtml, /data-ms-parallax="-0\.28"/);
      assert.match(openedHtml, /Aprilia Diah Pramesti/);
      assert.match(openedHtml, /Groom &amp; Bride/);
      assert.match(openedHtml, /Save The Date/);
      assert.match(openedHtml, /Love Story/);
      assert.match(openedHtml, /Our Moments/);
      assert.match(openedHtml, /Wedding Gift/);
      assert.match(openedHtml, /Konfirmasi Transfer/);
      assert.match(openedHtml, /Wishes/);
      assert.match(openedHtml, /SAMSKARA X STORY TAMUVA/);
      assert.doesNotMatch(openedHtml, /HUBUNGI KAMI/);
      assert.doesNotMatch(openedHtml, /samskara\.createed|samskara_created/);
      assert.doesNotMatch(openedHtml.toLowerCase(), /invisimple/);
      assert.match(
        openedHtml,
        /data-motion-section="hero"[^>]*data-motion-direction="down"/,
      );
      assert.match(
        openedHtml,
        /data-motion-section="couple"[^>]*data-motion-direction="left"/,
      );
      assert.match(
        openedHtml,
        /data-motion-section="events"[^>]*data-motion-direction="right"/,
      );
      assert.match(
        openedHtml,
        /data-motion-section="stories"[^>]*data-motion-direction="left"/,
      );
      assert.match(
        openedHtml,
        /data-motion-section="closing"[^>]*data-motion-direction="up"/,
      );
    });

    it("supports custom fotoArRum and custom per-story images (plus 'none' hide mode) in MaroonSongketTheme", () => {
      const customInv = makeInvitation({
        templateCode: "maroon-songket",
        baseLayout: "maroon-songket",
        contentOverrides: {
          fotoCover: "/uploads/demo/cover-utama.jpg",
          fotoArRum: "/uploads/demo/foto-khusus-arrum.jpg",
          galeri: ["/uploads/demo/galeri-1.jpg", "/uploads/demo/galeri-2.jpg"],
          kisah: [
            {
              tahun: "2022",
              judul: "Pertemuan Kampus",
              cerita: "Bertemu di kampus.",
              image: "/uploads/demo/kisah-custom-1.jpg",
            },
            {
              tahun: "2024",
              judul: "Momen Tanpa Foto",
              cerita: "Cerita tanpa gambar.",
              image: "none",
            },
            {
              tahun: "2026",
              judul: "Momen Otomatis Galeri",
              cerita: "Mengambil otomatis dari galeri.",
              image: "",
            },
          ],
        },
      });

      const coverHtml = ReactDOMServer.renderToStaticMarkup(
        React.createElement(
          ToastProvider,
          null,
          React.createElement(
            InvitationMotionProvider,
            { invitation: customInv },
            React.createElement(MaroonSongketTheme, {
              invitation: customInv,
              defaultOpened: false,
            }),
          ),
        ),
      );
      // Opening cover still uses fotoCover while Section 2 uses fotoArRum
      assert.match(coverHtml, /src="\/uploads\/demo\/cover-utama\.jpg"/);
      assert.match(
        coverHtml,
        /data-ms-arrum-photo="true"[^>]*src="\/uploads\/demo\/foto-khusus-arrum\.jpg"/,
      );

      const openedHtml = ReactDOMServer.renderToStaticMarkup(
        React.createElement(
          ToastProvider,
          null,
          React.createElement(
            InvitationMotionProvider,
            { invitation: customInv },
            React.createElement(MaroonSongketTheme, {
              invitation: customInv,
              defaultOpened: true,
            }),
          ),
        ),
      );

      assert.match(
        openedHtml,
        /data-ms-arrum-photo="true"[^>]*src="\/uploads\/demo\/foto-khusus-arrum\.jpg"/,
      );
      assert.match(
        openedHtml,
        /data-ms-story-photo="0"[^>]*src="\/uploads\/demo\/kisah-custom-1\.jpg"/,
      );
      assert.doesNotMatch(openedHtml, /data-ms-story-photo="1"/);
      assert.match(
        openedHtml,
        /data-ms-story-photo="2"[^>]*src="\/uploads\/demo\/galeri-1\.jpg"/,
      );

      // Setting fotoArRum: 'none' hides the top arch photo cleanly while keeping Q.S Ar-Rum quote
      const hiddenArRumInv = makeInvitation({
        templateCode: "maroon-songket",
        baseLayout: "maroon-songket",
        contentOverrides: {
          fotoArRum: "none",
        },
      });
      const hiddenArRumHtml = ReactDOMServer.renderToStaticMarkup(
        React.createElement(
          ToastProvider,
          null,
          React.createElement(
            InvitationMotionProvider,
            { invitation: hiddenArRumInv },
            React.createElement(MaroonSongketTheme, {
              invitation: hiddenArRumInv,
              defaultOpened: true,
            }),
          ),
        ),
      );
      assert.doesNotMatch(hiddenArRumHtml, /data-ms-arrum-photo="true"/);
      assert.match(hiddenArRumHtml, /Ar-Rum/i);
    });
  });

  describe("9. Full-Screen Fast-Scan QR Check-In Across All Templates", () => {
    it("renders FullScreenQrModal via InvitationFloatingControls when opened across any template", () => {
      assert.equal(typeof FullScreenQrModal, "function");

      const controlsHtml = ReactDOMServer.renderToStaticMarkup(
        React.createElement(InvitationFloatingControls, {
          isOpened: true,
          showQr: true,
          isOpen: true,
          qrValue: "https://app.tamuva.com/events/demo/checkin",
          guestName: "Aprilia Diah Pramesti",
          guestCategory: "VIP",
          guestPax: 2,
          theme: "maroon",
        }),
      );

      assert.match(controlsHtml, /role="dialog"/);
      assert.match(controlsHtml, /aria-label="QR Check-In Tamu"/);
      assert.match(controlsHtml, /bg-white text-black/);
      assert.match(controlsHtml, /max-height:62vh/);
      assert.match(controlsHtml, /Aprilia Diah Pramesti/);
      assert.match(controlsHtml, /VIP QR Check-In Tamu/);
      assert.match(
        controlsHtml,
        /Arahkan QR Code ini ke scanner petugas registrasi/,
      );
      assert.match(controlsHtml, /Tutup QR Code/);

      // Grup guest hides QR floating button & modal even if isOpen=true
      const grupHtml = ReactDOMServer.renderToStaticMarkup(
        React.createElement(InvitationFloatingControls, {
          isOpened: true,
          showQr: true,
          isOpen: true,
          qrValue: "https://app.tamuva.com/events/demo/checkin",
          guestName: "Keluarga Besar",
          guestCategory: "Grup",
        }),
      );
      assert.doesNotMatch(grupHtml, /aria-label="QR Check-In Tamu"/);
      assert.doesNotMatch(grupHtml, /aria-label="QR Code Tamu"/);
    });

    it("replaces floating QR and Wishes QR Pass in MaroonSongketTheme with QR Check-In button below scroll icon", () => {
      const inv = makeInvitation({
        templateCode: "maroon-songket",
        baseLayout: "maroon-songket",
      });

      const maroonWithQr = ReactDOMServer.renderToStaticMarkup(
        React.createElement(
          ToastProvider,
          null,
          React.createElement(
            InvitationMotionProvider,
            { invitation: inv },
            React.createElement(MaroonSongketTheme, {
              invitation: inv,
              guest: { name: "Budi Santoso", category: "VIP", pax: 2 },
              defaultOpened: true,
            }),
          ),
        ),
      );

      assert.doesNotMatch(maroonWithQr, /QR Check-In Pass/);
      assert.doesNotMatch(maroonWithQr, /aria-label="QR Code Tamu"/);
      assert.match(maroonWithQr, /QR Check-In/);
      assert.ok(
        maroonWithQr.indexOf("ms-wheel-dot") <
          maroonWithQr.indexOf("QR Check-In"),
      );
      assert.doesNotMatch(maroonWithQr, /height="128"/);

      const draperyInv = makeInvitation({
        templateCode: "drapery-pink",
        baseLayout: "drapery-pink",
      });
      const draperyWithQr = ReactDOMServer.renderToStaticMarkup(
        React.createElement(
          ToastProvider,
          null,
          React.createElement(
            InvitationMotionProvider,
            { invitation: draperyInv },
            React.createElement(DraperyPinkTheme, {
              invitation: draperyInv,
              guest: { name: "Budi Santoso", category: "VIP", pax: 2 },
              defaultOpened: true,
            }),
          ),
        ),
      );

      assert.match(draperyWithQr, /Tampilkan QR Check-In/);
      assert.match(draperyWithQr, /aria-label="QR Code Tamu"/);
      assert.doesNotMatch(draperyWithQr, /height="128"/);

      // Hide QR Pass when showQr=false or Grup category
      const invNoQr = makeInvitation({
        templateCode: "maroon-songket",
        baseLayout: "maroon-songket",
        contentOverrides: { showQr: false },
      });
      const hiddenQrHtml = ReactDOMServer.renderToStaticMarkup(
        React.createElement(
          ToastProvider,
          null,
          React.createElement(
            InvitationMotionProvider,
            { invitation: invNoQr },
            React.createElement(MaroonSongketTheme, {
              invitation: invNoQr,
              guest: { name: "Budi Santoso", category: "VIP", pax: 2 },
              defaultOpened: true,
            }),
          ),
        ),
      );
      assert.doesNotMatch(hiddenQrHtml, /Tampilkan QR Check-In/);
      assert.doesNotMatch(hiddenQrHtml, /aria-label="QR Code Tamu"/);
    });
  });

  describe("10. Pendopo Joglo & Merak Keraton (pendopo-merak) Opening Video & Reusable Assets", () => {
    it("resolves pendopo-merak and joglo-merak in templateRegistry and renders Gebyok cover + opening video + Pendopo parallax layers", () => {
      assert.equal(getTemplateComponent("pendopo-merak"), PendopoMerakTheme);
      assert.equal(getTemplateComponent("joglo-merak"), PendopoMerakTheme);

      const inv = makeInvitation({
        templateCode: "pendopo-merak",
        baseLayout: "pendopo-merak",
        defaultOverrides: {
          introVideoUrl: "/videos/pendopo-merak-opening.mp4",
          motionDirection: "up",
          motionSections: {
            hero: "down",
            couple: "left",
            events: "right",
            stories: "left",
            gallery: "up",
            gift: "up",
            rsvp: "up",
            closing: "up",
          },
        },
      });

      const coverHtml = ReactDOMServer.renderToStaticMarkup(
        React.createElement(
          ToastProvider,
          null,
          React.createElement(
            InvitationMotionProvider,
            { invitation: inv },
            React.createElement(PendopoMerakTheme, {
              invitation: inv,
              guest: { name: "Raden Ayu Sekar Arum", category: "VIP", pax: 2 },
              defaultOpened: false,
            }),
          ),
        ),
      );

      assert.match(coverHtml, /src="\/videos\/pendopo-merak-opening\.mp4"/);
      assert.match(coverHtml, /width="720"/);
      assert.match(coverHtml, /height="1280"/);
      assert.match(
        coverHtml,
        /\/images\/pendopo-merak\/01-amplop-gebyok-tertutup\.png/,
      );
      assert.match(coverHtml, /data-pm-petals="true"/);
      assert.match(coverHtml, /Raden Ayu Sekar Arum/);
      assert.match(coverHtml, /Buka Undangan/);

      const openedHtml = ReactDOMServer.renderToStaticMarkup(
        React.createElement(
          ToastProvider,
          null,
          React.createElement(
            InvitationMotionProvider,
            { invitation: inv },
            React.createElement(PendopoMerakTheme, {
              invitation: inv,
              guest: { name: "Raden Ayu Sekar Arum", category: "VIP", pax: 2 },
              defaultOpened: true,
            }),
          ),
        ),
      );

      assert.match(openedHtml, /data-pm-hero-stage="true"/);
      assert.match(openedHtml, /data-pm-hero-anchor="true"/);
      assert.doesNotMatch(openedHtml, /data-pm-hero-photo="true"/);
      assert.match(
        openedHtml,
        /\/images\/pendopo-merak\/02-pendopo-joglo-penuh\.png/,
      );
      assert.match(
        openedHtml,
        /\/images\/pendopo-merak\/03-latar-oval-keraton\.jpg/,
      );
      assert.match(
        openedHtml,
        /\/images\/pendopo-merak\/04-bingkai-atas-ronce-batik\.png/,
      );
      assert.match(
        openedHtml,
        /\/images\/pendopo-merak\/05-taman-bawah-merak-teratai\.png/,
      );
      assert.match(
        openedHtml,
        /\/images\/pendopo-merak\/06-ornamen-bunga-sudut\.png/,
      );
      assert.match(
        openedHtml,
        /\/images\/pendopo-merak\/07-pendopo-joglo-tengah\.png/,
      );
      assert.match(openedHtml, /data-pm-parallax="-0\.08"/);
      assert.match(openedHtml, /data-pm-parallax="-0\.12"/);
      assert.match(openedHtml, /data-pm-parallax="-0\.16"/);
      assert.match(openedHtml, /Mempelai Pria &amp; Wanita/);
      assert.match(openedHtml, /Menuju Hari Bahagia/);
      assert.match(openedHtml, /Kisah Cinta Kami/);
      assert.match(openedHtml, /Momen Bahagia/);
      assert.match(openedHtml, /Wedding Gift/);
      assert.match(openedHtml, /Konfirmasi Tanda Kasih/);
      assert.match(openedHtml, /Doa &amp; Ucapan/);
      assert.match(openedHtml, /QR Check-In/);
      assert.match(openedHtml, /SAMSKARA X STORY TAMUVA/);
      assert.match(
        openedHtml,
        /data-motion-section="hero"[^>]*data-motion-direction="down"/,
      );
      assert.match(
        openedHtml,
        /data-motion-section="couple"[^>]*data-motion-direction="left"/,
      );
      assert.match(
        openedHtml,
        /data-motion-section="events"[^>]*data-motion-direction="right"/,
      );
    });
  });
});
