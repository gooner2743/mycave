/* =========================================================
   GOONCAVE — PANTALLA DE BIENVENIDA (js/welcome.js)
   - 364 URLs únicas en 3 columnas (se excluyeron 3 favicons)
   - Mezcla aleatoria por columna + orden round-robin (Col 1, 2, 3...)
   - Tiles rectangulares horizontales (más anchos que altos)
   - 5 diapositivas con ES y EN juntos arriba del archivo para editar fácil
   - Soporta botón "Volver a home" (returnToWelcomeHome) y contador de visitas
   ========================================================= */

(() => {
  // Evita error si index.html todavía carga welcome.js dos veces
  if (window.__gcWelcomeLoaded) return;
  window.__gcWelcomeLoaded = true;

  // =========================================================
  // 1) CONFIGURACIÓN RÁPIDA (EDITA AQUÍ)
  // =========================================================
  const WELCOME_STORAGE_KEY = 'gooncave_welcome_seen_tab_v1';
  const WELCOME_LOGO_URL = 'imagenes/imagen_2026-12-18_020914463.png';

  // Límite de imágenes únicas por carga y cantidad por mitad de columna
  const WELCOME_MAX_UNIQUE_IMAGES = 60;
  const WELCOME_TILES_PER_HALF = 11;

  // =========================================================
  // 2) TEXTOS DE LA PORTADA · Puedes usar apóstrofos. Para comillas dobles internas, escribe \".
  // =========================================================
  const WELCOME_COPY = {
    subtitle: {
      es: "¡¡BIENVENIDO A TU CUEVA DE GOONING, TU REFUGIO DEL QUE NO QUERRÁS ESCAPAR!! Un espacio diseñado para hacer más profunda tu adicción y llenarte de placer con videos, imágenes, BPM, captions personalizadas y todo lo que te ponga. ¡NO HAY LIMITES!",
      en: "WELCOME TO YOUR GOONING CAVE — YOUR NEW HOME. YOU WON’T WANT TO LEAVE. A space built to dig your addiction deeper and flood you with pleasure. Multiple screens, endless photo loops of ass, pussy, tits and cock, custom captions, BPM beats and goon hypno audio. Everything that gets you hard and keeps you edging. THERE ARE NO LIMITS."
    },
    btnAbout: {
      es: "¿DE QUÉ SE TRATA?",
      en: "WHAT IS THIS ABOUT?"
    },
    btnStart: {
      es: "INICIAR SESIÓN DE GOONING",
      en: "START GOONING SESSION"
    },
    slideSkip: {
      es: "INICIAR SESIÓN DE GOONING",
      en: "START GOONING SESSION"
    },
    ageNotice: {
      es: "TODO ESTÁ PERMITIDO",
      en: "THERE'RE NO LIMITS."
    },
    privacyNotice: {
      es: "Llena tu mente de porno y morbosea las fotos que quieras. Sí, fotos de conocidas son bienvenidas (todo queda en tu dispositivo nada más)",
      en: "Full your brain with porn and jerk off with anypicture that u want. Yes, even IRL pics. All keep inside your device, it's safe."
    },
    visitorLabel: {
      es: "navegadores registrados",
      en: "browsers counted"
    },
    btnBack: {
      es: "← Inicio",
      en: "← Home"
    },
    btnPrev: {
      es: "← Anterior",
      en: "← Previous"
    },
    btnNext: {
      es: "Siguiente →",
      en: "Next →"
    },
    imgPlaceholderHint: {
      es: "Pega tu URL de imagen en WELCOME_SLIDES (js/welcome.js)",
      en: "Paste your image URL in WELCOME_SLIDES (js/welcome.js)"
    }
  };

  // =========================================================
  // 3) LAS 5 DIAPOSITIVAS DE "DE QUE SE TRATA"
  //    Layouts:
  //      - Slide 1: 'hero-text'   -> Texto grande centrado e imagen opcional
  //      - Slide 2: 'media-left'  -> Imagen izquierda | Texto derecha
  //      - Slide 3: 'media-right' -> Texto izquierda  | Imagen derecha
  //      - Slide 4: 'media-left'  -> Imagen izquierda | Texto derecha
  //      - Slide 5: 'media-right' -> Texto izquierda  | Imagen derecha
  // =========================================================
  const WELCOME_SLIDES = [
    // --- DIAPOSITIVA 1 (TEXTO GRANDE E IMAGEN OPCIONAL) ---
    {
      layout: 'hero-text',
      imageUrl: "", // Usa "" para dejar solo el texto.
      badge: { es: '', en: '' },
      title: {
        es: "TU CUEVA DE GOONING PERSONAL",
        en: "YOUR PERSONAL GOONING CAVE"
      },
      desc: {
        es: "Esto no es una página de porno normal. Es tu estación multi-pantalla hecha para que te hundas más profundo. Abre varios videos a la vez, pon carouseles de bodypics en bucle infinito, escribe captions que te hipnoticen, activa BPM y audio de goon hypno. Todo en un solo lugar para edgear más tiempo, mirar más y no parar nunca. Aquí vienes a hacer más fuerte tu adicción.",
        en: "This isn’t regular porn. This is your multi-screen station built to pull you deeper. Open several videos at once, loop endless bodypic carousels, write captions that fuck with your head, turn on BPM and goon hypno audio. Everything in one place so you can edge longer, stare more, and never stop. You’re here to make your addiction worse."
      },
      tags: { es: [], en: [] }
    },

    // --- DIAPOSITIVA 2 (IMAGEN IZQUIERDA + TEXTO DERECHA) ---
    {
      layout: 'media-left',
      imageUrl: "imagenes/imagen_2026-12-18_140039693.png",
      badge: { es: '', en: '' },
      title: {
        es: "METE LOS VIDEOS QUE QUIERAS",
        en: "LOAD WHATEVER VIDEOS YOU WANT"
      },
      desc: {
        es: "Pega links de páginas porno o carga videos directo desde tu computador. Abre varios a la vez en distintas pantallas. Puedes poner hardcore, JOI, hipno, lo que te ponga. Todo corre al mismo tiempo para que no tengas que cambiar de pestaña ni parar de mirar.",
        en: "Paste porn links or load videos straight from your computer. Open several at once on different screens. Hardcore, JOI, hypno, whatever gets you hard. Everything runs together so you never have to switch tabs or stop staring."
      },
      tags: { es: [], en: [] }
    },

    // --- DIAPOSITIVA 3 (TEXTO IZQUIERDA + IMAGEN DERECHA) ---
    {
      layout: 'media-right',
      imageUrl: "https://chumley.barstoolsports.com/union/2025/07/06/hot-girl-gif-468.7030b357.gif?crop=4%3A3&width=560&frame=1",
      badge: { es: '', en: '' },
      title: {
        es: "CARRUSELES DE FOTOS PARA MORBOSEAR",
        en: "PHOTO LOOPS TO GOON TO"
      },
      desc: {
        es: "Selecciona fotos porno o sube cualquier foto que tengas en tu dispositivo (culos, coños, chicas de Instagram, conocidas, lo que te ponga). Pónlas en carruseles que giran en bucle infinito. Puedes mirar el mismo set una y otra vez mientras edgeas. Perfecto para morbosear material personal o el que más te obsesiona.",
        en: "Select porn pics or upload any photos from your device (girls, ass, pussy, whatever gets you). Put them in carousels that loop forever. Stare at the same set over and over while you edge. Perfect for gooning to personal material or the stuff that owns you."
      },
      tags: { es: [], en: [] }
    },

    // --- DIAPOSITIVA 4 (IMAGEN IZQUIERDA + TEXTO DERECHA) ---
    {
      layout: 'media-left',
      imageUrl: "imagenes/Grilla 9.png",
      badge: { es: '', en: '' },
      title: {
        es: "DISEÑA TU GRILLA DE GOONING",
        en: "DESIGN YOUR GOONING GRID"
      },
      desc: {
        es: "Arma el layout que quieras. Combina videos en varias pantallas + carouseles de bodypics a los lados + captions en el medio. Tú decides qué se ve, cómo se ve y cuánto ocupa cada cosa. El setup queda fijo para que solo tengas que sentarte y empezar a edgear.",
        en: "Build the layout you want. Mix videos on multiple screens + bodypic carousels on the sides + captions in the middle. You decide what shows, how it looks, and how much space each thing takes. The setup stays ready so you just sit down and start edging."
      },
      tags: { es: [], en: [] }
    },

    // --- DIAPOSITIVA 5 (TEXTO IZQUIERDA + IMAGEN DERECHA) ---
    {
      layout: 'media-right',
      imageUrl: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTA-v6liYPsQZjb3eSL92wh8JZlV4513H8-5nPGtp2ltVChPcEy_gkW2W0&s=10",
      badge: { es: '', en: '' },
      title: {
        es: "CAPTIONS, TRACKING Y TUS SESIONES",
        en: "CAPTIONS, TRACKING & YOUR SESSIONS"
      },
      desc: {
        es: "Escribe captions personalizados que salen en bucle mientras gooneas. Registra cada edge y cada cum. Guarda el historial de tus sesiones y vuelve exactamente al mismo setup cuando quieras. Si quieres, comparte tus sesiones o layouts con la comunidad para que otros los usen y se hundan igual que tú.",
        en: "Write custom captions that loop while you goon. Track every edge and every cum. Save your session history and jump back into the exact same setup whenever you want. Share your sessions or layouts with the community so others can use them and sink just as deep as you."
      },
      tags: { es: [], en: [] }
    }
  ];

  // =========================================================
  // 4) COLUMNAS DE FOTOS PARA LA CASCADA (364 URLs únicas)
  // =========================================================
  const WELCOME_WALLPAPER_COLUMNS = [
  // Columna 1: GOONCAVE REAL PICS (115 URLs)
  [
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQRlzgPbyAnrmhZQHq5UAbMmtj5RElK11nmYd3TBxaeTQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQfudAyRGZpCyoy3Y1aZx03WV_BWH8jJDpJWaSmBz8fFQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQcmmqVxaZ876Hiu2SGC2yXNHTjOmLiReVTgoC5HJMuXA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR2oONnarD9veSSCcBp2Van6kerV40NIb8YfKhHYa_Evw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ9o53Qye2R5R6gvO_sKDt40uyMNjvgEJfD1Sx5xYb_tw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR3GULWUz3VdrZ7Lt6OjN6aM8rumqqsycMioT4Eo9sjPg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRLVlqMTYOpW48QLXdTJtMVz0bGJFfl3cTI_7UzsYsf3g&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQxDPSg51uL3GJIMJ88ZObIs6d9TftxUfnEexw3rVpuaQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSA6e-6Piy7SlC-JhqkjhpYGYk3v-GLQ3tWmHozi3FK7A&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTBM5z42AO9-431JncFncuARaQO7PBfU0R-0XBvlcxmHw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRL2jIXlHxu3KeUok8khQJxny1qE1gM8eY0KLUGgiva7Q&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQblILgfiYYDlmXo-Dtl1ZBvNOZuqhk2xBSsKX8l2SAYQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQeNuPRqzdOyNfDAWYatv-O4RHqXmB0Vn3PT6VFQGzwsg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQsfHxtVb_6GQdvI7U5AuZLxgxPBhvORgLbi-sejUinzQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRs0srBd-oDA6NB6jd-bvvPeQIkt43ywBnjA5_x1qGSUA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRgBBdDHpxgXst4PLTBm6eWk7bYaHu5j1dNTSG_k_NixQ&s",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTXGNq0lXrQJSB5hg2nWck_9asAXV-gCPNwUzI0_gB1qw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR1eFagm_RBc-vWoo1AmHXdWhWEd9qNjkAho1Ob-PlqYA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTMeo-al7wBsGeGymSSi3eY-0y6BAJr_DRk5qKBa2LI2Q&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSFCgxaSicsXer7h7PZfzSdowwS7GxKcDO2mHaXZicZ_A&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRyaJoqr63dTNG2lwDh78zHj6gAHybn7tJQ32-g6JTR6Q&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcShzNKDVyGL5bjPBs5NhVDsy8DYfxFQ3JdA31SAB7l9sA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRmqJqOK456_hslOBCejrHd2TQSvF99UA4U_sX9WyArzA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT_cR8Yo5tMcG-jb9TGm_0zBHdTVhKsbGhq4Mw3YLow2g&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRI_ctLo-F47u9v7dgJLlGfpN9D_9IprlkoIA6aYVf4Kg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSo8TNsFn8vQLBxOJJeVVIazq5idP_WK72N3qaqXfxGRw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQvr1Twfwbyx7oEZqAzBlhAUIUZSdI4n8M_Nvjvo3OHxQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSGFd-J2XvodUOqcrmcewkchlfw7b4TVsbT5RuqlI71hw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTFPdDWfZWP-4-yzqaqyJNOm0TJjeOc6ulucva7cqjHcA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTS1OVc3WYprcQVCepfFH07Of0iyj-gUYYUdu1YiTPJog&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT_Z_B6Gs3Tsu5SpMbFe00lBnfFt-M0Hy2N0GTX0W30dw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSrl5m93-mvlEhecYiGBA9NefFHB--aPaQSqsAvwW6E9Q&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQRhfN1-08RAfq49OrgE6Txo81qNbELGwdCUzNpogkPQQ&s",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRfPLJWKh_xdz7PnPQtRYbvnOOka8YJxRaQBck_A0ep7A&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRaHzERUNZRXbg6Z9zdByqynQSRtTri_6-Lu3QP-jq9HA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSjo23xgBqN-8Xl6e7I4WbyouD6FFwVmzlT78uzhwjXFQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS4O6dRI0iL8v-Rw5Zk7zmgcyZx3diOZWK01POsnwltdA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTdNHNRnBcXS9vcBLMtJH8N4FOqA0T_GBpH9KtLtiTr5g&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQP6iuLnNEjjXotABkyBeLQtPrxVoZCRCezWOhdFfHZ2xADz1Q-TZy14kU&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSJHK4BNOIPYrxQippjw9XpedBEzWiictHSx1dic7OCQQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRJMtadib4rST3Pwt3hgjc0LCfwJd-4oSdNv8f4sKZR1w&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR-rADbFI9Y4kpzylD44qYcsmxnMpSR7RoNaRa3zD2JMw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQmuezR1uJ6eJ4cOKs1wjlaAxr0gmQ-ErQoGhMH8oHjzw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQzVOrFfQaaYcW1nNg9ZZBoOU0rjYq4xmoTIwtnrUP2_A&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTXv9vfdGWp7cCcJaCXaOoHgGgc4gDMO0sLIwD7Y9KFPw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQBAAm9A_5b31-JPHXfwfpkRySjL0EjWOCBfle_3haHDA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRR7nFFsmgQxCgZNdpKHFYDg5beMaCsNn38Z-iB5cpC1A&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQRFKinGY56KcWinqNX3fF0w0Xkh7l_2RPSI0iFT0rQYw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR41nA1Ze1NqxhBtTEwk_bZKftioUbI48Cm-mGsNjcrDw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSso0yZES2YKx_SErv5XRKcFiABp7NaxVmIYkgFQns-bw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQE4o_M2y9bnygbMZWwUeh91jd4o9BfNQIs2KqNm2L8oA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTe7j3mKzvUZwyC-eU0NTJ8sBI33V6qxUiMfBhvkjxqDg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ20qiJfg16uyEq1VpSsyZzJNm1AhIfYg3vTuOlEE_LGw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRf_eAMqV7EXERbJAUd9-GHDovqxpEXum_Wd-h1TmnAKw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRuF_3L3tBHoLKKD1st-vwPWg6h4B2l5IbrA7041KsmGw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTckYPzLg00WHJyqh42vw_CCxiJYNNiTYd39aNpz0ePeg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSCynvPwEILz6ykVFNgof0zhXuJho9CRVWb592CP7_lMg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQhFkeDxrTu0r_bEqkMJ4XAA-ZOZ8uR1zaW4ie6X3IVCQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQXLAVkYQIJ5PcOSxjx7xhd7mUIoG6CZzP4lZzLt7BEgg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQN5-XeZc_z0XW-wK3-ldlj7QvUzqv21OOybAgeu20f4Q&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRmiwr9WhXb-ydRNQjPWHK96Hrng9f4t37EA-Na5ieqaA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRbzpD4PhO7SPS_LhK4Wf7PqPQbzGlYeMa_FQa4vlSluA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ2AbuCw3nMmXPByiW27f12_Jpf7gE-i2RHDMEKvSmblg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQC8NweQvFS-94t_FbvuzlavuvrU-o67KtxGPKAZAJSng&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQZad__3iFlWnLK5VOZ1FE10rOrYQGtQ6UO51CILKqKhg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQXtsx7FYhOQt0PTR9OEmst_2T02U2xJaqNZpRpn55PpA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQvQAWdmlKYw2sPE4TawqcbKQoiqlQbEqD_jFY45p0Wig&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSJLkLS7XZi2sSS3Rw6yVWa28ZHYKWTNUxsqnVl3MhlIg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSk8ZyrjZfpPMLiv1v0qK5NqJN1vGe90Wp7Koqcz8J8NA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRxXt3lnhwKKcjrQ1yUSX6qahm672hclNKJ6bDT_JX63Q&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSU4JiEe5oipaTlMrdpp3hIcj0M1dWJPQoSRxF_15pk5A&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTRJcGX4thSwEmo-w-0OSo9jS0Sl3XEL1vrt7P3RttYTQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQXPeigWTs0Sbgj1IbK5ydOcU02gGrQ_Q2wzE4-amc75g&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTznnirkA6sQS7b5zp8B6UnOtihiO8g-NnXrRD70XhmvA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRJHuIJRx6aAeBp3MCImfk_OKmMz0Z3Tnjb6on86MPj8w&s",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTLQ8XT3W6mgQVUk6HiCqa-9ZafbXtSpb_H86Eky7VrZQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSr8cbAQu89nqCur_QuhZwvcTM8lCCEqBCJx5w05mFX6Q&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTKqMhBCB1Au9SJMR3iss6H4cgECI5sAweDHyrqOlo1lw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRwRrV6urj6L_KCPK_msb-Ko5FA44sKM7TDzpdBqAQmeA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQGKW0zTAOvzSDFcqJutn5aiMtamSMih4iDi1lakmlAlA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRXRV9l6r8R26npQC1gbGWRrTFlipqZZqgl0oojarIOhA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSlwX5xfLtMBh82L2hC1yVKdZTHXPhqyK5zoqJ6xnxm9A&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRBj8fIRHYjoOidmsbha9qDY0Tu_3v8SrpXPxVERO7oCA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ9UHO7_EhhTHagI3wSh810P9Flo9_oJ4lJ6VTkj1IDxg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSuQBU7JbJH4JFR7JuRRfGom2WPDS39iJFrg_Q_J58qqg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS9dDQCdInEYRsGXUMrVQAyKj1fKthuEOZGcf7hmX8Swg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTYAv9jrObcK8Al12LzYH3eInrlQbu2eUN5j1D3XQVLwg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ-zeJO329L-UePm6ncPhSSJTFX28pn5MzRChX3Im-Sbw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTgtPzPEHujbhqx8RywZUemNe1yn68jCKIeeJMCy9UA-Q&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSeEgKrH4OiOofJU1qBP2q4_iFOllOxbl8pnTSv1HV1uA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR_4Z3HkLd_k0Rr-U3nl1Sa3_6cMuu4eDV5fk5cKRZU4w&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTtIS64wi3iOJB8AS5TEdJbwgirgQYbIHK1w_B8uXgm8w&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQAKSWvp0xz-Pw9rcvdy_ziEBYQWSqFQWBhlgJR5MBqFg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR4QoO3w2vYx9RvUwP21LAA8Cto5Hp-sO3oQE3P33dFSg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSP_6aS2-Rs1YOY47jX7yrcr-bz-8xJSSHPmIJgDyEqvQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTHmNUfwImV9tRdNHYpqbnn1oRzDKrm_3-9mqvyFbdM-w&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT6KEqvbtWHVJ3Ji2oeEoWD9m0V5hOlq9f4ArBnfTAbVw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSvGc4jrnsZjQ96w-69qBYiX_BIEnjLjoCDfFHd-1wfhw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT6_TBYoiFSasESlOaRHj5dA6jDXmWcSGqAE7Ychm7jaA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQOwjeNef2f9G8eH3rlcBU7VD88TiS-ypdu6ZCS8sL_rA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTNBWsPHyn8UeT0nJ4Cvzv45C1PEBS3FsgBJnOUZHdFzA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRaYiIk1fDQBBubvr8JDIZOnZRp05uaoHXhvOFD-WTZZw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTmgz2oi--TeznypcuCfTBoWVtytNYNBt8Oox4fjXoUow&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSeFdGeB89dYQ_0N5hhfEYtHc_bvkwtfXPwadAtLDTkgw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQEBXPsbf2_z3CAAxnKPBQYLYMNVqj1KMp7N-ErvYXlTQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR0aCeuEgyPeml0OKat808R-4wHNiI-Uhe4OZd6PU5lHQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSU5ue6lbZ3F6xBUnlhZtWzldx1F7YxKgwOECq8ylFbNQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTdyudThFo92_nlNWEGBQshz1LJAGs7zRds_rivANAr0A&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRelg2vuKuicxyGDLUAwtz4c3-mj0ksByCv0B_EabxXMg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRSdUVg6XIVL96Bc4AOBjfwfsCOs_Sm7I-tzeDsESuw3w&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ17laXXsWmGXZ7DJdtmbNJx46jeOcxE-Qt8enxgyfMjA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT1FIDkcO01tCCn-oKjj9K6_ohA5OPxFcB85nxfsqaV7Q&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRAPbcQBzqtKl0sf1i-rI57be8gi_wxSX-F6KC8dMcNGw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRd9JzzY_XSJEAuvEOchvSl3-zLZvm6iXGxdbrjG7yfVg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRoeFjfRiYfA3UKKW0OxP3v7mFq1BZmymDcqZcXdAFJaA&s=10"
  ],
  // Columna 2: SPLIT SCREEN VIDEOS (SS) (158 URLs)
  [
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSfWUmXdsqqgxion2tpiZTV06qH3x3qk6pIaUdCAgAwAQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQCr1RAhRRgCX3siUEgOW0yhMCfxpRycitNScHf9u2TVw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQy0hwvc6nG1zuN0yUjEyif1iR2PprP0D9Oz-Gs-jvH7A&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRAILfF-6C8pY9cNo1DchUfgeGfjh6zbmwoe8vRiZGlSw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTX-o_Hj4YeSSxGvk7sWSKkhctOT00Y0AROeDzh5cjMrQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTxcql4Oe-tO9sOgAyjo5zPtLtybSKFuShkKokzjPmR2g&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTIpx4XzmSh_WqYh1RjN3iJzWSv2qfGb18tSjdZKX4uEg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT8M5WlRahkf5mKY-1a7nP-d6SO7DIzXBlYOn20WSw2kQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRBpuclDOnVZX_qbgd-bYq_lvB7ELpiZXkfgcev-N_jsA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQmd4y7xK0TyxKo4Nffn4_JG_nyayH0eU6YRGAcEzWhzg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQr1sOVWq1pm4qeENdaL8xejZXiMLzTYZ-mip_Y9Srkeg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSvq4oOJOtb52oyfLuwLBjbvRv6sfxemv7yvJhlUR91pw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSXaHt67qcvJM1Zhc-NMLYaNh5zwAhqXsCRNfUi3S2RUA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSEG5LuPDzKY3mQTYcSdZQSVJRrPtJDuQMpUPawPU0Lew&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQzg-Uubl6Wt75E4u8o_W518d_P-7l2Eh8mFke3SYGQ3w&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQkv4_END8BvYgcJ8hQYKb4d76B3m_PRsC3SAta9A6fOA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQIovGp7x2JFFP7l-BU4LwLjV6q73YkkhUUxAcLyNM3fQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQK0o0nivs5hO7iEijrLak-oQIuquz5-FHoXS4AFt1M-A&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTX8keCqf86GrC9a9allTgrfCs9wyouIsjrkCyzpQSeww&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTjs8mmUlOL2p2wOCHgtxlx4h2YtF_RbMI1fFD_jivNWg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRpNPH56vTi1ziGXZ7KnRe5uu53E_mUTg3NN1MvjHTk8A&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRHIZTduuy1_XVUPXgzH5VYOlLOhPikFP3c6zWg5gAcVw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTNRqLHqaivy1STTfAZ2FIKnwWLyWYc9RkKzG2J0QwrKA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTzKGUZLxkbCwwk9KSA_81A2AeH5L1fIds-fhsEzu2ciA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQa31ZH1E45_1gou3OWEfLRG1R4x_bmJPKKHE7yZxPJIA&s",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQgKiwk4t8zkIn1B4n7yAY-_zdRFTjukrplm9ylNFLBKw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRdUoJe3eJRb0yJY3lZZ8nazB5XPPMpR_EVQNQkUW_kJg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTYew0LDAEIcli0GLVRDrHgNiQeVE54Yb_coGm_PR9dGg&s",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRin4xDHK8ZQLZPltRm0K37SBQK632ThWfrUD4Jr_CbFA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRUP4W2lbqKcIvpvtCjEovoYsSUDhRosudzhciROb0DtA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT7NCX5fyevkYxulmT-h5Bel403meqP90DnXiZg4IDbRA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRfQ6icVVVAUDMdJ0oW0N1zqo_soct-ihtgGPxuzYcTrQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSkVtggm0DwEoju8XgBhn5ns8-3olQwpGmY2qyulsGyFA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRjmH6ly8ZGyGHaFHUJxkXTBOCOdOgw_1Nv7Ko4Zoiz7w&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSv2jvlLdsMy1U-OrnJmsCD5w6NLXmIBv6qbNVzLA9U7g&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQyS4TK3ncF9XPSue-a4MZ9k2N0QOvYV-F1rZBMCdPA-A&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSMebzrGDIFiINDJVyRVdIjesAeg-nBr7TtxJksFydXcw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS4vm0m2w4I7YrVvmARBRvrzpxrUIqgLTH1brKSOhwchQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTaGCLhl-KuZJprO7x5CPbLut_frsLnFuYU8bCBwKj_Sw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQrSSFDOsoQbI3vsGeXsxu5gXKLmxYvzaUIzw8Qx7Zshw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQY76RFTR-oN2oGFLE-II0v1ylx_uO6ROMoyU6SYpVCZg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQh5kfZ-CAtdo-Z4sMqyAis-E7YrFV6B_0gmDlC56JUjw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRRekd72biBlapOkX6E4df2_sGNFAjbsB0ghSQ0Wb9dUA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQYtc64Ci82MZrc9J_iT_3d2stpxStIZ-slNdA2VTCTvA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRe32vq4hXc_0zc8NdbejhdtSh0egX-LxiaNcbKyDh-gQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTcxWPkIIyDfenhRcRYBQDBM5CAONkO9eFFtIWdT9vf-A&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSZmV1HrWfLQlZhd2r_EYkVlxCfVkatACGxgE4eREHyyQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS_g7T2O32xn8e5El2Fu9LPvV6HvmjiIl-Jc3Ue1PzT0g&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQPsuZyXBPebdCEtua8H8ocMgcfDEpSw_04dUmTf9EqOQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQKAapzt9LdYZTx3pyAznSe5sbt8NVphuPHCZQxX-58uA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRPFcXP8ARr_MFeTpyBOWeVdpJpNmjVku62czCJeUxrEw&s",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQbIFoByXNoqNj1M0wuCTCDSnonToSwB0nfaZvkL6tABA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSDkAtM-WFiD1svcAt6xzJjR6iMXzJugQSDFk86v-wJaw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSs7lrGrLD5m5nW63fGHfwlL5EVakK1lGvGhdVocKlhwg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTuo9GRQRHDDw-sY-9tujWd9aDxST7aDww9z1LiOkGh8Q&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR2sIOTEpJaCisvOlY0F0CuYxplmwRNk3iV_koxFVDGVg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQkIkXPvWElK4nrmDGjvB2QvsVqv4R0eFBEcP7nn6Y2Eg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSCr28-jZnSljZ8Ye7q88rp9cQ5IGrAdu9skUgYND6LlA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ1v_DtsVCIW0zLbSSwOXxQ3dKjILgjCIrLltPGL03XQA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSG6Bd02N1uRLunCmzOelR3MPkhKfUARMHVmgQeJ-YIwA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRBE7SKt-8YGxSkFMMaMJmdf3vdgOxk00pstvE3fDPTHA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcST78Lcphf5VyMcrPVz3li2pNJrwYDBMOuUsjMO42XzOQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT1DzaIwKEvpZBrjErSPyWwCEi7zLKfonvx12lOgSbHNg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR8OYRU7-5m-c61ouRNihswYaytl0eIRZKSVg90EYLcwg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRj380i6go-7zFRkUTHVHOrzRqWSXrxcjjDTYTaJL2S6g&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTb4fxSVcAxlAYKqvRV1HfFRlaC_xzxyaqwQmBbwfGxwQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSbimr_96yTQN7IvQzEboObRnCAeGaD8IzuEUWMU8mYEw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT6M8UWkPxF9SJeBO6AZ5AXUqmSPKO30hFSqJWMFaKwWA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRcPrnymZRnx7-KNM9ZjpzBhRq7pqyW44f7GZRiGZU2wg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT1nAml2SrXnm419Md7fzcjbmyn0Nl6owpGOuhzQ1O49w&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSw_9MyRS8UncNyJDrljS5VIDWibFBnJ6JDX838a4Zs_A&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ4KCVqutv0EjYpalV4D_c7qb2fHaLdTArYRkSBZhSxiA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQCXOgpKsGhb5BRIcIA5Sq-wrRKunLBWDiizN1YVAq7Ng&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ7342ONkLj-QR2Lh6hEw7pUEQiNfL01TD2YqgLphhmJw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRxj2h9LEugW4DWto33Hg8kMkbYBm5Szn7gWS6YRp8A7Q&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT4_ayuzpzD9bwASoqRm0gopmXiC1zCDiakOdGzMZnmfQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQCRC1_-Cau7lw9LD-TVezdwZgbreU5-j9e16AMMXTNvQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRw6Pv4qz36I6NaLQHdS1F5kmK4E3GqU5-21ZKNXlosEg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRMvWICaEIQtrINNKf3l38Fklq8YLwBu9RLMWm-dxrT3w&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTStcPsp9MKzTQ4_ZknuwcdNVB3pYhdcDgb-qh-xE4iGg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS_2Sut3bY3aocEIuG7m-FPaEBSkuADe8Cv6AMmx8Qu0g&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTyIwgIqa99YVDO-XPbKaM2LGljjxhLwRINEYbtFeEQdg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRI5BJzoIMm9SbzV7E6KojwsfHVwtGeNnuGv-Yfite9Rg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS6N1z9mK_aYp5_m0ybEQY4zKBr_w2xmS3n-PrJ5B1v0Q&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ88f5os61mA0pdpdMno5Oo6QzRRAbHUvn11OdGHqlaqg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRx_6XJkJd_43svSL_LQ3uea6QHEDzrS5V-VMSq8WuL6g&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTbvXVyAvRjvcOdZy9UgMhElFkYw08uGKoG_V7HjK_2QA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRNRWV6A4zerBAxjNToeIDHpSXwrHXZeGVqXRBcLxjrng&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRUJmi7fHM-2FL2btH78E9x_n1-bJjyuTGEsQaLvlOwkA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR6J_AzTiGsUz8nQsFgtaykanLaD3O6Jb4jTEyCJ5ja8A&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRSuObNQmjZUQn6oQO_p_4gky2k7bvQx882-P3bOZbx4w&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRq4vaKv7_egGT0HRn5Sfant-shuDDP4wHQFf4U_P8b_Q&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTBCGIb-7qvnyPh0cZRLsWAg85VQLrYOLigqp3-rFGdAw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS1uBq2gST8WbRTKgeU-Re5-2EU2ANIepJx12SwjeEOpg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRukAtUbTkPKuMKq63dxkb5Y-axpWZChouuK55QnKd87Q&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ18-yDZ0AEG-rORf6I6DC-4b5AelCrRYWW6WS9BxE1dg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTkqX1scHa05NTcOEJGV3TH65-LzFudeUmRXa6Ec9VDCg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSjle7hmJxobG4BEFDD-fbEb3Emx8r9kjiDrKVP0PB48g&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTGgnrR80gQboly5QWgOdPrqjGWAPSqrnmTkfUiKsywIw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRotEW8si_57FBryAZyREhGuTl5VY9dJeDK6CbFNdmBlA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRy0Whim-ABXSVPBuP-Y_28dydHNuUU_C1su6-87zboEA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTKPCBjllEqs976CMHeIREjY3Yo_42vhmp_Urj363pyqA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTRKcveqxBhQDXzhgYHuGMhTDJADjTsmazLa3qogN0AiQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSZqBhqhascaY8Qw-lGQI5i-gbgyYQ__vlRmD6Ipi_zhQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRdCr0eFchO2_jekA_nfsskXm4DI6Nv7nQeuumOEDO4AA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSOZgIPPCj7C43C_HZ6VMhuPDOCjUMY5NF5pYDCwaKcWA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT2ZMmki6KW_DwgOcww2cQXAxhJJ5IVWxHUeJI8UUDq_w&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQqznJPLWJmlcJK3KgtA7KJEO_petgu9ZawGgHn7pWvcg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSUEmlRvQL-3mtyxaP3fynISSaYYP1CuCuq15kVM8m0Ag&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ0wGfiFlGtZlh44eKWd7ymN1nV6B0guTOtLRgCytoSZQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT1kByBCsCemJQSM3ZBEkRvPqSrPO9HQTtv4fNB7Frd_A&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ8IHkZmF6282V1g4R2NN-KUjPwujFTAw5TBTTtQGhk9Q&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSCeH6piF8S82ftMpC3atY8VGFZer6hLGphFfes2ieM4w&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRHvkvdjStDmbpmhlKE_ey8dTwqHR_kD_s40y__Nle-NQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTcW_HtEQ-BIrgxT_mX2N5rTMA4OnFvKGi31EREG7auDA&s",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRj4-vf2dlqrtQfG6gYcvvNUUlkKrhL-vVXuro-sBLx8A&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTWycFuKGWPfRAftANbSA_YpM81x1rSGRCuBxCYoIuS3Q&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTodDhoW8lqPDHay5VxWZRboSjBIBUGqFDJFN2l3TrIfw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQksLsVA-G7JwLKfLi3DEHxAUh3nOOkP9V1rHzbVeJaUg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQfcvduGFkaGZ1GZbChbXEBMZiMbyNT5k0ZU6DUN049bQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ0EvJAVzR2XpCwJhwck0DkSExlvFrd4SVX6kVhSt-BIg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRmPXXSqYGBD9GbeyF6_2NK3g4eXj-UqPd5a7Hj4FV5pA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQV7KlOFcbXgV-PYoaUYJBROqf8KpD-RKlGx77rtrG7VA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRysendLAmVB8I7KC8zqYM5uDpJfmEXjePi8_XbW8PQrw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTHEtnKt0eA3ZLwkosrgSH2WBME8evPx0hy-Sb2Rrk7bg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRqS4TYGibyCS15qW6YV3O0P6XCkxAGHYwgn5vbEIyfvg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRGWA96d_BTJa5vVPlhnS9CyRnYlCdFQhjCSDGXldxgyQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSZRn8B04wGgZAhOag9w8iqYkcSZDMELo9jSKnoUjVHsQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRjWGP6yEJZFJSCGuZEjH2IHvgKWD7sMwateU-Gj5qG7w&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTSjj4_kt8ytXLbYMyhqNG33GsfSvv01IxeRIznX4e4lw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQqeIpHSyNp8LuHKNgWmAs2_-iRx9R26pLKLgPkgfnVRg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRKokgy98lhu3bZ45EHk3OUJSoL155XdqohPzANaS1b0A&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTR1SfhLqtKiUlP0VNS73lxw1_xA6zUU9YCzdFZBlkfnw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTN0--ETEbMdimEB-3af2QjHMS92tD4og4jfE3lMNmGMQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR_ng_3l5gUqUpAjJLAU_hJCYZhqyVq7jtE6k4VxIN7rw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSvR6kJCR1HI5krZJ9LcjNEbJuRJKwCWvE1up1mlw4EAQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSWJERpI2T6FY8cn5ImWKbMDjmRUkmIMfElM7LQWlU_lg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRztcmLHB7ZYUXGl2MpEhr1CFEC66UF_y-Ld6ticl3Rxg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRLwo9D0oqoHTYOs0kKSD40iPakUNy8d6VXnTXnWlYdPQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSts5pss7qUR2DWZsqlEjYsz_iOykBB8HnLHdnXkSz6EA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT97ZM_ASQ6ksZ8N5MWjeOcgVwjLSi6Op4eQ9b8b4ay0w&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSNxHHAAXOb22xfKBXG6WqBzVpihn-tHZlQwmEU1Jat6g&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTmJZs7ZJKB3iyOa040c9P-FeGGAvmLJ2W1UUJlCyNDSA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRp1ZUIxBQfKpI9U3jsx2Une7bhO6UHty16Ew2HUz-V-g&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRspHw0fiVEpY6ZIIiyu0bg706jzZDrD52_Bz3OT4Phuw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTNcFotdAW9nKN03XHcNl22M714oEV10J1uzpPIrBzrFw&s",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSC-_e__WqhQgf_maqWRV_BAuqu05UUW27iinDWfGy79w&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSSq2UTTsFKB5KgOopdB4qdnr6IdAr3nBZBGEKRvnl3_A&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQVK7GUjth0pxC8ngiaNL8ftyFfwDA-DE9zSnyanM_TSw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSphumZqcXQoRcJNJojc-ICkimf_x4SeOmH5jby8nIodg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSUO3S4mu0ogiqFlbyesXvZmCFjxnQ3J8D_9EgSDOV_OQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTOvokKra-ks0NUArT2r_rp3dgthB7ziR1I9ipcGd1Ldg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRw5lnXT54rRL6WRZu0ZH0EYyLfzgCeMirwxFdUZ8YIpA&s",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTrcAJxCTgKy45sYOqVuyDVI7Pqm186JR1FsJui_Nq9KQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSshFbOkWkqReV4HYHhf449231lJmdn1O165ukOeZ5Qhg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ2CBme5hjVN3JP6bODVQ8XnKWPcvsCatz0F-WWR2bb9Q&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTNNBWL4ur7UQNHPLPwwMqTUQ9wSeetshn8ftxkKOT4Kw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRf6rZILvW22lZCJCOs_wSzhr076lXjgk96YAJ87UxqGA&s=10"
  ],
  // Columna 3: GOON CAPTIONS (91 URLs)
  [
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSYSO25XYOt4tFayurMrAv5uVS3d4evygi_JW61iz5sIg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQCpH3v115Fh3-YKwYNIYJRmq1k-lCDwOHO56Yxp4T82g&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR9FQvV7mgil_AMEij8Pl7vE4Ctr-p5fih5MeLc7GT7AQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQM3JWxaYGxLttIs71cxW823E7x4gZFVth7TX6yE8P2kw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQfW_5Hm0IEObQB70e9hjgs9pcd0CZybgn0ScSFcqfpMQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSbvW1ZeyvGkNFajbX_B9ay-Zfwlayuq229DriiRmbU1g&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSxe5lBms_k18YysJn7peD-CYMIydKMApI0JzOSrpc36A&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTSQr5E1o3Q6VKXd-52p6Xa2e5Wos6dTnGbKVsx4l3i0Q&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTzoI4M95NMSEy4tST_PZys8obEW5xAyKF26hUDO09WsQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQyXaw1b29zilAPNK4GOJgyqXG9uEx_6rl-kvw2mMefFw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS-FNsq0RqygerCciy1t8uPkFSFe48S56BXoq3iHlomVg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTjvKaeOwf447kSnKg-xHFJyGOk2oG_HwpceHeN7ek1UQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRFXdMEAw-SW1EG0F8JVHTh_vyyzq8qgl4nzzmzT7vAYQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS_AQYQ4ndQQQwenXOUqORr7CUBcrUwi_BNiYBKQVccow&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTWUncWC1jrz6xwiwSpbGcvOhbqIjqC6hMVj8rgxWdhDQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTqOmklSDOp_u9xGezCI3213B71wVw5J2E612gdKrkXMw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTvzngaeYMrl4Jdga5RhAxU-vpjFc7GDBOmaf3dQd4wUQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQB7M6TzoceDGcRjkFidbbC-GOTRfX4dGen-XfSE7M9Sg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQT6Vw9ed_jfUCCv5SdcD-SMdnjvyDPFjM5nXGM6fE_4Q&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTMe2uwF2-6L94tlf7IEuHNouvfr4uXBxNdKcsUTUp49w&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTGMLICKPGrTNb4gHhJ03oEzm-CuzeT49hYnHduznj7fQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSfZmFjF_NU5N1N1e0Nuv7AUQjWRmCcyLH7td4OVASbMA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT3noq8AgO1qkmbuEwLDN4u9MH8UnWi_GJYACo61qt0wQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRxGhNpPczzB4hYpeMq6rF7UZljv1xZBXyNG8DdfZX25g&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRuRbToV-3UJLIp0trQ9QEU1ge2y6UE6IzaUsznMRwSMQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRbSPgQLlJ_O-uIi7W5BsEtxXs0b0JPzdTMICL1nRT1og&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQaGq8M2uiWE0oiDVhYDDJoMbE1ZGc4SrkP44Z3sNXdTw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSpa2rFAzBdwUGAPaAx5Bw3zV1VMgd6SSvyu4te8qWgmw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQTe2RkuRQ_7e6C7sCz9KV9FyRg3u2tYehVFRr9502O&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSl6ddmVxyVU0fF-Ex15pROncr1hsoT5Xqri6lmUM0PFA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSFj1BzHJubnzCjdr-h3S6V2NwXIlFmz-urlSBq-G8uGg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRawcuD-qE-OvJfdTMRrsQ13atB1WrHFL8V0pp8x8KuPg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR7YIfMatOVU_MBZwqiC7TwtwrgDVoWyQrfld3edtWKxw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSoEk1WfVDKX_DENH4tQwHM2-gsCgHx7PfuVGgL4byxRQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS-vL5ZafXyrTwDVE9skEwFXTAzHDdrRtv7Jvlas3WK3Q&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQcPujV7I6wJYl7ClLdT_ClXwhBL0_otZzl6YStzDdjLg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSVLTecTEMKWDfma2M0mmhKpynDqFdr_8C-KG2Y1XTWNg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTj7Br2-Xwn-PkNq1y7P-gENnn5ytS8HbX0jWRBaD9H1Q&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSWPnvJn96gZIMy8W9JDBTXDoFsROuLISh_ca5Q6n0RtQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSAl2trFXwi1E9_pG4uOrf2OpJzRv3QXNnMjrqAj8neUw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSpfePJVswB3dNrwo1QcrH6HqSh-HKjz7OqWGJLx3APKQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSVDNa1o-SxMU3cSjG22C2uC2hCjcYFjzYYOSw5GJ1vxw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT2a69je7_lhTm3WcIyEUaabLLpNOZi95pFRI0bsK3_A&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR0kfBXIATGMW5UhMMce9ionCxD3ISriMYIA02VNUdKYQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSLI9j8XvvX7McTigQMi-ClVeHLLjybRq4SJ5nMx2_81Q&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ2AXrT9HfHfU3HUZkfMrc2ZA4UyqsWDWZyy5wNB_BKPw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR_pIiku1CgW4iUusRMSvYLTmJF825hHcQe_s_O-JkJvg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSu8BFA69BJQGWiiZc65Q0jTnJKzH62v8-eZHTXYxEHBA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT0zCQidla3mqj8tSgPloYe9QvSeTcEuL6Sw9gdXOHH1w&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR2TKCkHkGyagj8I1UGv1ROtYYyvg8jRcv4wDUYrJDUIA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTPOOD9ZvK-ZUOrHefdkVWTPPCrbpUcKd3T5ZIMH4xF_w&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcReOgQuZdJKeP7V2KLqWxke_AdTsGSKvuLKJQSg8P6-jw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR5Jl662O1yXM6DBW_VLFX86bw6Y5AeJiW5pq52D1prbw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR8BPnyKvhRUVPY-aEAPlkf_MM8Z6xi1FuRGjcvTqIF1A&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQEBe9kbekYUYDngE6glfyoCvVwy1uypXbgjmGSpctuQA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTTWFbk3hf_FoJRbarbd_rmGOptABabZykdvOzx8ebimA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTot34dtDMF5eYiTzKGIpskONbKi-mucOVBO1JvAlsmxw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRRUsc5guCtEqVoU4IU_PLTbigjRWHCaQG2JvOd9mU-pg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTt6xMot1pA_X76JhLjL8lvvzVF_xyDlF6rc5m9-P2Tdw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS-Io0TSdxTVVohNqAbdLFxSvMrfIVNwr5JbiT8neMDHg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSkz5LEeU8_qODiWVhqWnafyP3BgyHISKwkJDTL2hsS2w&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRXZc8eNVxQF1eu_BFVQsMceAUw20sOfW6kKe9YFPXSJw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTKAMUIlKofkI3vlrvdKYafL-odhy7Qdp0uJn1QCSx83g&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSv9decVElrTQkllr_gSdRO-BWUjRQEA7CYVb9xtJ3Nnw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR68Fk9AyV-cPX83jb1dLv3Sp8d2r7ptBf3R_PSQx5Dow&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQDFZfcRE_pIeZYy7iyYIFWEEnQdgopsQDekuryV4u6yQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSd9QgRAPDB07pYSxaiiInb2QZWEIO3Pdso-6O5CV9ANQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQUnGJD8vXj3pKpSqexii7xDuiIoAizhFGLsGVNA8Dyqw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTBMgwMgzVQADv1gOLuX1f1tMGVEPChL0v45m42F6LhAQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ9s5PpETGNx_rj9TtJU82E0Gw3jvJgzpoPzLT-tnXuGA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTCe150K75EPTp8uengvYaOXeK6aZpyN_dfmhVL0entZQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQL7uOCNFoZOh3lTSNSnxRUXsm4lYx4cBxsfHornMKI4w&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQartmrhub1ErIsH3DZKsZCO86Ydh87EokQlUryvxtRZA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTwIldRQxOgv6tnbiEA48-BQ05Xkckz_j0ehGcNRzInWA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQm0ujRcyN4gIAMUA4nFW87YD4pLWzR7rYrhIcTXq95uA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRw7YsH0hkpWx4Vbyojt3Flh2Gu-VxYvh0pwJ5TbtpVUw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTcBA44Z9-0iRYqa9mpuXLNA_TyjdTyKrzUHtkcIKl2EA&s",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSE8QE2DNIqszORCHtPh9nzynE7VVLSdVgkeYCVmiCUxQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSzfBReFSK5PGHvk_UAddhz8bl9Oq_qPth0YdtaXoVYqg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRmoOXw9T_FcCOP9dgd3fsELvAxMpsCka08hgp_oTdSew&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTrR_Efr_9WyPGGY3J8AQqYtnMxABwrP7WXL61JrzRAkQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSnQ2pgmzequn18Kay5ygH4lXuw2q3fUfKr5N75extqhg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSttwjp-bwjlz6HTE_q9DLDjqQOHW5I2rWOaydDZCYLDw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTk4oCYPwJJ8QWdFD9_o1hVvLQpGhTp0JFx4hVvFqSe-Q&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSo3VYB-ckeJ8QMK42Yos6vqQkB2hR_Lr3J8l7I78fo5Q&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSRzpzFiMYvl0QYkSbpGWScKB7ISc-YapHPLDHmvxvO2g&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRfiIf0ruv-zU2zM0FNMLQPkEL3jw7T_VmtdeINcfxSlg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTAGQtzhL-3Lv5c_GuME8mFsQrtKlJKzCK3ipBpHRCSHA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTRLxPAUm0wKt4kGCIHT-Dk0r_52QJlWfgqxn-EOeUYsg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ9-R_3VBMLBRhLhRhvLAXOo1CROaQAQzf_HIFRKu8Vvg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSoK9vQNSfTspIFUvGtSg3TmVIgS7KSEpsZhrXaJb_G6A&s=10"
  ]
];

  // =========================================================
  // 5) LÓGICA DE PORTADA, CASCADA Y DIAPOSITIVAS
  // =========================================================
  let welcomeLang = 'es';
  let welcomeSlideIdx = 0;
  let welcomeActive = false;
  let welcomeLastColCount = 0;
  let welcomeResizeTimer = null;
  let welcomePanicObserver = null;
  let welcomeCachedUrls = null;
  let welcomeLogoBound = false;
  let welcomeVisitorCountValue = null;

  function pickText(field) {
    if (!field) return '';
    if (typeof field === 'string') return field;
    return field[welcomeLang] ?? field.es ?? field.en ?? '';
  }

  function isUsableImageUrl(raw) {
    const clean = String(raw || '').trim();
    if (!clean) return false;
    return /^(https?:\/\/|data:image\/|\.{0,2}\/|imagenes\/)/i.test(clean);
  }

  function hasSeenWelcomeThisTab() {
    try {
      return sessionStorage.getItem(WELCOME_STORAGE_KEY) === '1';
    } catch (e) {
      return false;
    }
  }

  function markWelcomeSeenThisTab() {
    try {
      sessionStorage.setItem(WELCOME_STORAGE_KEY, '1');
    } catch (e) {}
  }

  function detectWelcomeLang() {
    if (typeof currentLang !== 'undefined' && currentLang === 'en') return 'en';
    if (document.getElementById('hdrLangEn')?.classList.contains('active')) return 'en';
    return 'es';
  }

  // Columnas más anchas para que las fotos rectangulares horizontales se luzcan bien
  function getWelcomeColumnCount() {
    const w = window.innerWidth || 1280;
    if (w >= 1500) return 5;
    if (w >= 1024) return 4;
    if (w >= 680) return 3;
    return 2;
  }

  function shuffleWelcomeArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function getPreparedWallpaperUrls(forceReshuffle = false) {
    if (welcomeCachedUrls && !forceReshuffle) return welcomeCachedUrls;

    // Barajar cada columna por separado y mezclar round-robin: Col 1, Col 2, Col 3...
    const seen = new Set();
    const shuffledCols = WELCOME_WALLPAPER_COLUMNS.map(col => {
      const valid = [];
      for (const raw of col) {
        const clean = String(raw || '').trim();
        if (!clean || seen.has(clean)) continue;
        if (isUsableImageUrl(clean) && !/favicon/i.test(clean)) {
          seen.add(clean);
          valid.push(clean);
        }
      }
      return shuffleWelcomeArray(valid);
    }).filter(col => col.length > 0);

    const interleaved = [];
    const maxLen = shuffledCols.reduce((m, c) => Math.max(m, c.length), 0);
    for (let i = 0; i < maxLen; i++) {
      for (let c = 0; c < shuffledCols.length; c++) {
        if (i < shuffledCols[c].length) {
          interleaved.push(shuffledCols[c][i]);
        }
      }
    }

    welcomeCachedUrls = interleaved.slice(0, WELCOME_MAX_UNIQUE_IMAGES);
    return welcomeCachedUrls;
  }

  function createCascadeTile(url, tileIndex, colIndex) {
    // Proporciones rectangulares más anchas que altas
    const ratios = ['16 / 10', '4 / 3', '3 / 2', '16 / 9', '5 / 3', '16 / 10'];
    const rotations = [-1.6, 1.4, -1.0, 1.5, -1.2, 0.9];
    const shifts = [-3, 3, -2, 2, -2, 2];

    const tile = document.createElement('div');
    tile.className = 'gc-wf-tile';
    tile.style.setProperty('--gc-ratio', ratios[(tileIndex + colIndex) % ratios.length]);
    tile.style.setProperty('--gc-rot', `${rotations[(tileIndex * 3 + colIndex) % rotations.length]}deg`);
    tile.style.setProperty('--gc-shift', `${shifts[(tileIndex + colIndex * 2) % shifts.length]}px`);
    tile.style.setProperty('--gc-z', String((tileIndex % 3) + 1));

    if (url) {
      const img = document.createElement('img');
      img.src = url;
      img.alt = '';
      img.decoding = 'async';
      img.loading = 'eager';
      img.setAttribute('fetchpriority', 'low');
      img.referrerPolicy = 'no-referrer';
      img.addEventListener('error', () => {
        tile.classList.add('is-broken');
      }, { once: true });
      tile.appendChild(img);
    } else {
      tile.classList.add('is-placeholder');
    }

    return tile;
  }

  function buildWelcomeCascade(forceRebuild = false) {
    const bg = document.getElementById('welcomeCascadeBg');
    if (!bg || !welcomeActive) return;

    const colCount = getWelcomeColumnCount();
    if (!forceRebuild && colCount === welcomeLastColCount && bg.childElementCount > 0) {
      return;
    }
    welcomeLastColCount = colCount;
    bg.style.setProperty('--gc-cols', String(colCount));
    bg.innerHTML = '';

    const urls = getPreparedWallpaperUrls(false);
    const tilesPerHalf = WELCOME_TILES_PER_HALF;
    const durations = [38, 48, 34, 44, 40];
    let cursor = 0;

    for (let c = 0; c < colCount; c++) {
      const col = document.createElement('div');
      col.className = 'gc-wf-col';

      const track = document.createElement('div');
      track.className = 'gc-wf-track';
      const dur = durations[c % durations.length];
      track.style.setProperty('--gc-dur', `${dur}s`);
      track.style.setProperty('--gc-delay', `-${((c * 7.3) % dur).toFixed(1)}s`);

      const colItems = [];
      for (let t = 0; t < tilesPerHalf; t++) {
        const url = urls.length > 0 ? urls[cursor % urls.length] : '';
        cursor++;
        colItems.push(url);
      }

      // Dos mitades idénticas para bucle continuo hacia abajo sin salto
      for (let halfIdx = 0; halfIdx < 2; halfIdx++) {
        const half = document.createElement('div');
        half.className = 'gc-wf-half';
        half.setAttribute('aria-hidden', 'true');
        colItems.forEach((url, t) => {
          half.appendChild(createCascadeTile(url, t, c));
        });
        track.appendChild(half);
      }

      col.appendChild(track);
      bg.appendChild(col);
    }
  }

  function destroyWelcomeCascade() {
    const bg = document.getElementById('welcomeCascadeBg');
    if (bg) bg.innerHTML = '';
    welcomeLastColCount = 0;
  }

  function setupWelcomeLogo() {
    const img = document.getElementById('welcomeLogoImg');
    const fallback = document.getElementById('welcomeLogoFallback');
    if (!img || !fallback) return;

    const cleanUrl = String(WELCOME_LOGO_URL || '').trim();
    if (!cleanUrl) {
      img.style.display = 'none';
      fallback.style.display = 'flex';
      return;
    }

    if (!welcomeLogoBound) {
      welcomeLogoBound = true;
      img.addEventListener('load', () => {
        img.style.display = 'block';
        fallback.style.display = 'none';
      });
      img.addEventListener('error', () => {
        img.style.display = 'none';
        fallback.style.display = 'flex';
      });
    }

    if (img.getAttribute('src') === cleanUrl && img.complete) {
      if (img.naturalWidth > 0) {
        img.style.display = 'block';
        fallback.style.display = 'none';
      } else {
        img.style.display = 'none';
        fallback.style.display = 'flex';
      }
      return;
    }

    img.src = cleanUrl;
  }

  function buildSlideImagePlaceholder(slideNumber, rawValue) {
    const box = document.createElement('div');
    box.className = 'gc-slide-placeholder';

    const numEl = document.createElement('div');
    numEl.className = 'gc-slide-placeholder-num';
    numEl.textContent = `SLIDE ${slideNumber}`;

    const hintEl = document.createElement('div');
    hintEl.className = 'gc-slide-placeholder-hint';
    hintEl.textContent = pickText(WELCOME_COPY.imgPlaceholderHint);

    box.append(numEl, hintEl);

    if (rawValue && !isUsableImageUrl(rawValue)) {
      const codeEl = document.createElement('code');
      codeEl.className = 'gc-slide-placeholder-code';
      codeEl.textContent = rawValue;
      box.appendChild(codeEl);
    }

    return box;
  }

  function renderWelcomeSlide() {
    const total = WELCOME_SLIDES.length;
    if (total === 0) return;
    welcomeSlideIdx = Math.max(0, Math.min(total - 1, welcomeSlideIdx));
    const slide = WELCOME_SLIDES[welcomeSlideIdx];
    const layout = slide.layout || (welcomeSlideIdx === 0 ? 'hero-text' : (welcomeSlideIdx % 2 === 1 ? 'media-left' : 'media-right'));

    const bodyEl = document.getElementById('welcomeSlidesBody') || document.querySelector('.gc-slides-body');
    const counterEl = document.getElementById('welcomeSlideCounter');
    const badgeEl = document.getElementById('welcomeSlideBadge');
    const titleEl = document.getElementById('welcomeSlideTitle');
    const descEl = document.getElementById('welcomeSlideDesc');
    const tagsEl = document.getElementById('welcomeSlideTags');
    const visualEl = document.getElementById('welcomeSlideVisual');
    const prevBtn = document.getElementById('welcomeSlidePrevBtn');
    const nextBtn = document.getElementById('welcomeSlideNextBtn');
    const dotsEl = document.getElementById('welcomeSlideDots');

    if (bodyEl) {
      bodyEl.scrollTop = 0;
      bodyEl.classList.remove('is-hero-text', 'is-media-left', 'is-media-right');
      bodyEl.classList.add(`is-${layout}`);
      bodyEl.dataset.layout = layout;
    }

    const slideTitle = pickText(slide.title);
    const slideDesc = pickText(slide.desc);
    const slideBadge = pickText(slide.badge);
    const slideTags = Array.isArray(slide.tags?.[welcomeLang])
      ? slide.tags[welcomeLang]
      : (Array.isArray(slide.tags) ? slide.tags : []);

    if (counterEl) counterEl.textContent = `${welcomeSlideIdx + 1} / ${total}`;

    if (badgeEl) {
      badgeEl.textContent = slideBadge;
      badgeEl.style.display = slideBadge ? '' : 'none';
    }
    if (titleEl) {
      titleEl.textContent = slideTitle;
      titleEl.style.display = slideTitle ? '' : 'none';
    }
    if (descEl) {
      descEl.textContent = slideDesc;
      descEl.style.display = slideDesc ? '' : 'none';
    }

    if (tagsEl) {
      tagsEl.innerHTML = '';
      if (slideTags.length > 0) {
        tagsEl.style.display = '';
        slideTags.forEach(tag => {
          const sp = document.createElement('span');
          sp.className = 'gc-slide-tag';
          sp.textContent = tag;
          tagsEl.appendChild(sp);
        });
      } else {
        tagsEl.style.display = 'none';
      }
    }

    if (visualEl) {
      visualEl.innerHTML = '';
      if (layout === 'hero-text' && !slide.imageUrl?.trim()) {
        visualEl.style.display = 'none';
      } else {
        visualEl.style.display = '';
        const rawImg = String(slide.imageUrl || '').trim();
        // Las páginas de video no se pueden mostrar como imágenes.
        if (/^https:\/\/(?:[a-z]+\.)?eporner\.com\/video-/i.test(rawImg)) {
          const link = document.createElement('a');
          link.className = 'gc-mini-btn accent';
          link.href = rawImg;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          link.textContent = welcomeLang === 'en' ? '▶ Open video ↗' : '▶ Abrir video ↗';
          visualEl.appendChild(link);
        } else if (isUsableImageUrl(rawImg)) {
          const img = document.createElement('img');
          img.alt = slideTitle || `Slide ${welcomeSlideIdx + 1}`;
          img.decoding = 'async';
          img.referrerPolicy = 'no-referrer';
          img.addEventListener('error', () => {
            if (!img.isConnected) return;
            visualEl.innerHTML = '';
            visualEl.appendChild(buildSlideImagePlaceholder(welcomeSlideIdx + 1, rawImg));
          }, { once: true });
          img.src = rawImg;
          visualEl.appendChild(img);
        } else {
          visualEl.appendChild(buildSlideImagePlaceholder(welcomeSlideIdx + 1, rawImg));
        }
      }
    }

    if (prevBtn) {
      prevBtn.textContent = pickText(WELCOME_COPY.btnPrev);
      prevBtn.disabled = welcomeSlideIdx === 0;
    }

    if (nextBtn) {
      const isLast = welcomeSlideIdx === total - 1;
      nextBtn.textContent = isLast ? pickText(WELCOME_COPY.btnStart) : pickText(WELCOME_COPY.btnNext);
      nextBtn.classList.toggle('accent', isLast);
    }

    if (dotsEl) {
      dotsEl.innerHTML = '';
      for (let i = 0; i < total; i++) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = `gc-slide-dot${i === welcomeSlideIdx ? ' active' : ''}`;
        dot.setAttribute('aria-label', `${welcomeLang === 'es' ? 'Diapositiva' : 'Slide'} ${i + 1}`);
        dot.setAttribute('aria-current', String(i === welcomeSlideIdx));
        dot.addEventListener('click', () => {
          welcomeSlideIdx = i;
          renderWelcomeSlide();
        });
        dotsEl.appendChild(dot);
      }
    }
  }

  function renderWelcomeVisitorCount() {
    const el = document.getElementById('welcomeVisitorCounter');
    const numEl = document.getElementById('welcomeVisitorCountNum');
    const lblEl = document.getElementById('welcomeVisitorCountLabel');
    if (!el || welcomeVisitorCountValue === null || !Number.isFinite(welcomeVisitorCountValue)) return;

    const locale = welcomeLang === 'en' ? 'en-US' : 'es-CL';
    if (numEl) numEl.textContent = welcomeVisitorCountValue.toLocaleString(locale);
    if (lblEl) lblEl.textContent = pickText(WELCOME_COPY.visitorLabel);
    if (!numEl && !lblEl) {
      el.textContent = `${welcomeVisitorCountValue.toLocaleString(locale)} ${pickText(WELCOME_COPY.visitorLabel)}`;
    }
    el.style.display = 'inline-flex';
  }

  async function updateWelcomeVisitorCounter(registerVisit = true) {
    const el = document.getElementById('welcomeVisitorCounter');
    if (!el) return;

    try {
      if (window.CommunityAPI && typeof window.CommunityAPI.getVisitorCount === 'function') {
        const count = await window.CommunityAPI.getVisitorCount(registerVisit);
        if (typeof count === 'number' && Number.isFinite(count) && count >= 0) {
          welcomeVisitorCountValue = count;
          renderWelcomeVisitorCount();
        }
      }
    } catch (e) {
      // Si la red o un bloqueador impide consultar el contador, se mantiene oculto sin romper la portada
    }
  }

  function applyWelcomeCopy() {
    const setText = (id, field) => {
      const el = document.getElementById(id);
      if (el) el.textContent = pickText(field);
    };

    setText('welcomeSubtitle', WELCOME_COPY.subtitle);
    setText('welcomeCommunityBtn', {es:'COMUNIDAD',en:'COMMUNITY'});
    setText('welcomeStartBtn', WELCOME_COPY.btnStart);
    setText('welcomeAboutBtn', WELCOME_COPY.btnAbout);
    setText('welcomeAgeNotice', WELCOME_COPY.ageNotice);
    setText('welcomePrivacyNotice', WELCOME_COPY.privacyNotice);
    setText('welcomeBackBtn', WELCOME_COPY.btnBack);
    setText('welcomeSlideSkipBtn', WELCOME_COPY.slideSkip);

    document.getElementById('welcomeLangEs')?.classList.toggle('active', welcomeLang === 'es');
    document.getElementById('welcomeLangEn')?.classList.toggle('active', welcomeLang === 'en');

    renderWelcomeVisitorCount();
    renderWelcomeSlide();
  }

  function setWelcomeLanguage(lang, syncMainApp = true) {
    welcomeLang = lang === 'en' ? 'en' : 'es';
    applyWelcomeCopy();
    if (syncMainApp && typeof window.setLanguage === 'function') {
      window.setLanguage(welcomeLang);
    }
  }

  function openWelcomeSlides() {
    const root = document.getElementById('welcomeScreen');
    if (!root) return;
    welcomeSlideIdx = 0;
    renderWelcomeSlide();
    root.classList.add('is-slides-open');
    document.getElementById('welcomeHomeView').inert = true;
    document.getElementById('welcomeBackBtn').focus();
  }

  function closeWelcomeSlides() {
    const root = document.getElementById('welcomeScreen');
    if (!root) return;
    root.classList.remove('is-slides-open');
    document.getElementById('welcomeHomeView').inert = false;
    document.getElementById('welcomeAboutBtn').focus();
  }

  function prevWelcomeSlide() {
    if (welcomeSlideIdx > 0) {
      welcomeSlideIdx--;
      renderWelcomeSlide();
    }
  }

  function nextWelcomeSlide() {
    const total = WELCOME_SLIDES.length;
    if (welcomeSlideIdx < total - 1) {
      welcomeSlideIdx++;
      renderWelcomeSlide();
    } else {
      enterAppFromWelcome();
    }
  }

  function isPanicCurrentlyOpen() {
    if (typeof panicActive !== 'undefined' && panicActive) return true;
    if (document.body.classList.contains('panic-active')) return true;
    const panicEl = document.getElementById('panicScreen');
    if (!panicEl) return false;
    const cs = window.getComputedStyle(panicEl);
    return cs.display !== 'none' && cs.visibility !== 'hidden';
  }

  function syncCascadePauseState() {
    const root = document.getElementById('welcomeScreen');
    if (!root || !welcomeActive) return;
    const shouldPause = document.hidden || isPanicCurrentlyOpen();
    root.classList.toggle('is-paused', shouldPause);
  }

  function onWelcomeResize() {
    clearTimeout(welcomeResizeTimer);
    welcomeResizeTimer = setTimeout(() => {
      if (welcomeActive) buildWelcomeCascade(false);
    }, 180);
  }

  function onWelcomeKeydown(e) {
    if (!welcomeActive) return;

    // Permitir siempre ESC para modo pánico
    if (e.key === 'Escape') {
      setTimeout(syncCascadePauseState, 30);
      return;
    }

    // Mientras el modo pánico esté abierto no interceptar nada
    if (isPanicCurrentlyOpen()) return;

    const root = document.getElementById('welcomeScreen');
    const inSlides = !!root?.classList.contains('is-slides-open');

    if (inSlides && e.key === 'ArrowRight') {
      e.preventDefault();
      e.stopPropagation();
      nextWelcomeSlide();
      return;
    }
    if (inSlides && e.key === 'ArrowLeft') {
      e.preventDefault();
      e.stopPropagation();
      prevWelcomeSlide();
      return;
    }

    // Evitar que atajos de la app (M, H, E) se disparen detrás de la portada
    if (!e.ctrlKey && !e.metaKey && !e.altKey) {
      const k = e.key.toLowerCase();
      if (k === 'm' || k === 'h' || k === 'e') {
        e.stopPropagation();
      }
    }
  }

  function attachWelcomeListeners() {
    cleanupWelcomeListeners();
    window.addEventListener('resize', onWelcomeResize);
    document.addEventListener('visibilitychange', syncCascadePauseState);
    document.addEventListener('keydown', onWelcomeKeydown, true);

    const panicEl = document.getElementById('panicScreen');
    if (panicEl && typeof MutationObserver !== 'undefined') {
      welcomePanicObserver = new MutationObserver(syncCascadePauseState);
      welcomePanicObserver.observe(panicEl, { attributes: true, attributeFilter: ['style', 'class'] });
    }
  }

  function cleanupWelcomeListeners() {
    window.removeEventListener('resize', onWelcomeResize);
    document.removeEventListener('visibilitychange', syncCascadePauseState);
    document.removeEventListener('keydown', onWelcomeKeydown, true);
    if (welcomePanicObserver) {
      welcomePanicObserver.disconnect();
      welcomePanicObserver = null;
    }
  }

  function enterAppFromWelcome(tab = 'new') {
    if (!welcomeActive) return;
    welcomeActive = false;
    markWelcomeSeenThisTab();
    cleanupWelcomeListeners();

    document.getElementById('welcomeHomeView').inert = false;
    document.documentElement.classList.add('gc-welcome-exiting');

    setTimeout(() => {
      document.documentElement.classList.add('gc-welcome-skip');
      document.documentElement.classList.remove('gc-welcome-exiting');
      document.getElementById('welcomeScreen')?.classList.remove('is-slides-open');
      destroyWelcomeCascade();

      if (typeof window.onEnterAppFromWelcome === 'function') {
        window.onEnterAppFromWelcome();
      } else if (typeof window.openAssistantModal === 'function') {
        window.openAssistantModal(tab === 'community' ? 'new' : tab);
        if(tab === 'community') Community.library();
      } else {
        document.getElementById('assistantModal')?.classList.add('open');
      }
    }, 430);
  }

  // Reabre la portada desde el botón "Volver a home" dentro del asistente
  function returnToWelcomeHome() {
    const root = document.getElementById('welcomeScreen');
    if (!root) return;

    if (isLaunchingSession || document.body.classList.contains('session-ready')) return;
    try { sessionStorage.removeItem(WELCOME_STORAGE_KEY); } catch {}
    document.getElementById('assistantModal')?.classList.remove('open');
    root.classList.remove('is-slides-open');
    document.documentElement.classList.remove('gc-welcome-skip', 'gc-welcome-exiting');

    welcomeActive = true;
    welcomeLang = detectWelcomeLang();
    setupWelcomeLogo();
    applyWelcomeCopy();
    buildWelcomeCascade(true);
    syncCascadePauseState();
    attachWelcomeListeners();
    updateWelcomeVisitorCounter(false);
  }

  function initWelcomeScreen() {
    const root = document.getElementById('welcomeScreen');
    if (!root) return;

    if (hasSeenWelcomeThisTab()) {
      document.documentElement.classList.add('gc-welcome-skip');
      if (typeof window.onEnterAppFromWelcome === 'function') {
        window.onEnterAppFromWelcome();
      } else if (typeof window.openAssistantModal === 'function') {
        window.openAssistantModal('new');
      } else {
        document.getElementById('assistantModal')?.classList.add('open');
      }
      return;
    }

    // Primera visita en esta pestaña: asegurar que el asistente no quede abierto detrás
    welcomeActive = true;
    document.getElementById('assistantModal')?.classList.remove('open');

    welcomeLang = detectWelcomeLang();
    setupWelcomeLogo();
    applyWelcomeCopy();
    buildWelcomeCascade(true);
    syncCascadePauseState();
    attachWelcomeListeners();
    updateWelcomeVisitorCounter(true);
  }

  // Exponer funciones para handlers onclick del HTML y otros módulos
  window.setWelcomeLanguage = setWelcomeLanguage;
  window.openWelcomeSlides = openWelcomeSlides;
  window.closeWelcomeSlides = closeWelcomeSlides;
  window.prevWelcomeSlide = prevWelcomeSlide;
  window.nextWelcomeSlide = nextWelcomeSlide;
  window.enterAppFromWelcome = enterAppFromWelcome;
  window.returnToWelcomeHome = returnToWelcomeHome;
  window.updateWelcomeVisitorCounter = updateWelcomeVisitorCounter;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWelcomeScreen);
  } else {
    initWelcomeScreen();
  }
})();
