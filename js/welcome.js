/* =========================================================
   GOONCAVE — BIENVENIDA POR PESTAÑA (sessionStorage)
   340 URLs únicas embebidas desde LOGN APP FOTOS.xlsx (Hoja 1)
   Distribuidas por columnas con ordenamiento round-robin aleatorio.
   ========================================================= */

const WELCOME_STORAGE_KEY = 'gooncave_welcome_seen_tab_v1';

// 1) Pega aquí la URL directa del logo grande cuando la tengas lista
const WELCOME_LOGO_URL = 'imagenes/imagen_2026-12-18_020914463.png';

// 2) URLs del Excel agrupadas por sus 5 columnas originales (35, 63, 64, 79, 99 = 340 únicas)
const WELCOME_WALLPAPER_COLUMNS = [
  // Columna 1 (35 URLs)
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
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRaHzERUNZRXbg6Z9zdByqynQSRtTri_6-Lu3QP-jq9HA&s=10"
  ],
  // Columna 2 (63 URLs)
  [
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQooX-TPd5ILwheLNKvPqDPT6xQ_nvG8r2rkeSgmJ6EJQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQkvfv_WakdIozUzN0O_rdgKLUZjse6qnJTeIDLGicbhw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQuN6Q363qww_w5Uls0uL52nkQwv2woCFNfByAr6Ktshw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQanOUqPBME1tf8TJzOLuvx34ZFX0nxhrCiYxh3PwXgqQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS9ecVwniwm697gZNWZaq_jetB9s7JbI2mhZOL3VEmEVA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSdIzy7ff4P38bhY21knQaNZU07YfWsLF9gvRYFU8VS7Q&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTFLU9rT_1oO6vmLk8g5PwaqloO0IZV09iLMxLbI5FeSw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQs7WX-IorOSWRpcKrcnAoMAM6iTQKRGbCWEg2Cx4-UWg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTihRTTBXhIclzGGgAhmjZVY4ql1jgGeDQ8eWyg-TCwLg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQWMQXi04s8hVLm8OQHHMlj-BM9MTlz3QqhK4XJIEhwuw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTuMWLJ9YTAMRNFMTJLGeaVX8KcfFbzEelOQOGBjNoUkg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTOslrgPMfTuvKRmTjc-EBJ7Dp-qAjo6_jZj6Fp7TryAw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcThLdE3-Ta3yI_FupBXru13hPsMZM0arbNmGA0p_zstvQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQu3N0dKpI5aJuUdFoRmtSf8c94jUe8A3yqt88nzERsgA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSBoE9spAyBpx-QvhwmEcb5st3gdQhNG_YyHwMNP4sLgw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ6S6vM7j7xyQPSabFxloRAcLF7W8AzxTtHnzPGZyUarQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSiucS-xN5JoNrRs-kWpV97e-CoDBSBumnPLRZZxPOq_g&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSBj9CvkhxMnCF3w85laZsPzBq4isC1mAQlqHjLyRqwNQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSI-ysxD85WZF9n3rf98TSrGX3xzd_l7x3NaYVoyef6kA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQTqAN65MoN6iVXJDSK0y50qvxuRTciW4ozFGLf3ga9vA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRo1BP9miV2y-CxhxzysjpY5J670bvwkkIFRDHSnoFriw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSLdv3tEeCTH7VziHxNX1c0LAzcudO-0-AX0vlAjkqGNQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRBAZynMzh_MG1GNiID2I8FygEIMVzfPljJxTOHnRONng&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTwblsi7Xst15qsT1hL5jwgch23FLtIakICl8BqrLnTBQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSU46_kr0UWpi8OVP0370D0dWblL7ptXuyA3RLSrOxc_Q&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQckDCYDwSm9jxGNHLQbObz_6PA7_9lo-DAYMoBp9AGiw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTlJst90ACD69-xsQ4A2OoFiw-3ZwEfMDikAfZxtmAwjg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ802ZzLfElyBBoGNzKFyia_6HzshVI8aYefe7CS4464Q&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRcFq2Fa-4LmNwe5tSaxHghqaYMjyFoBDGZorBf1pZ6lQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQQdk8NAuZ0qnZhn2ynzg68P_qwdzY0ZfwZCG3gS_nxcQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSKQyh-gGt8AR_cW-7vAmcOydDcrY290oboVVeWtehpFQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTirivnYDFWg1d2zInzhqDmqWdzn2Rgd90Pcb4CucXuOA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQu3SZWrdNqpTtaEgrDzYLwoXUx3xRb5sk2a3Q-MTlXIQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRyg9AWZ_oAj_7mjAuRIREoaRi-e62sI4R83HyG_R8kfQ&s",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTkfyeO25de_DuT-SXWEUlossuzZDHr2y6oBq7L2fzaFg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRcbH0V_WUeJBMKBMA5IRDaL1yt4-ET0v60z3XsKJmQXw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT0INn7MQ7mJDlLdeTIZarokHOCjDq3xekZMB-JTFQs_g&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT7ynVrw42iGqrngK6eUo8nWkQ6D_TVt3cG57kVmTbEEA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSQ6Wu_0cZq_1fP7MQQsM2rI_4Ln12sldDeGQqsrGzVFw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQOfccNaD47N7srnc2W88fRglt24vD2Or5LOqFOf8IMWA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRGfIapmWyUxyqbSlyiC0N3L1Dv8IjVB_3G9TN--teNwg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSoXEuSa0m1Nl8v4_si_THs7cQbF7H0RftMiWY2P3bklA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQpgvYv3_p4xDFGh6wwGk_3l3RpGd_NO9ONky1RtcIb0w&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQj3U0z285ejhuxZM_Hza3fgVXAsaBWa5VP0vL39B_VRg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSbah_w7rUT-5UuPDv8xdwp1FrDNR_Z6IL_3YquV_lgNQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSJHNfYvFgLDJSZhSAGHR3-__3zJ5SSWq2fvl1vX4UalA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQUlGUTvhkqTOYwmidJVRC9_0hdR3WKHYss4-JUOu1P-g&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQeC51EmZLuqCrDR1tsbAZpDQ259LMxbg6vU0nvH3b1iw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQffYELBwpaUQikw7rhPzPXfPo287_FC_s3tuokVJlqQQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRTH-08xXaxiJXAWitQkG-O4njwdCNUMmrg-0BTuNNeUw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcROR4cmISSMPUDW_PWB66Ym-LPq5AyZ8YexVSozhrL4Vw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTb-bBAJHapODHkHjSpR0lY4VbWs8vIDipI8-0QjapHaw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRPPY8Rtllj-iSJ9DDy-0ozqQOQu3jgxWAEOFZwD8wPKg&s",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT8a4FRQXoSlXeQTmw-IAjrFEfo2z-_gqAGHhDXxAgKDA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSiBQcXWztjbE0COU8_8V6LkLMiH0umr8WqKBCqc25DZg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR4_nEBMutCJv6UnvOgHsOh1PHdp2n_kXeR42Bjq0vEZQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS47Zc70Iu_fNluwI7lSV4gtrS4hsl13D4qVBdarkN8xA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTO06v7t-_szHS8_El6EGpK0x94oJwkEtg8aRDiMjcgTg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQoUzTBr3Yw1TGqxpC_ty45QmU6iw2ZDHxyzXJMoXFoxw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTud_s82_r9VxDrsKTYteu7MYjtI2tySTkw9hdyuSNMiA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRfnHCkUj5SF_7W4aqC2xZSz8SJUkWcZIn7Bl3hT-j8kQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT8i5jP8ue2QzOsciZQsYzu0LD6AZJepIdvE7EiPkJQ3g&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSgW8q6QseM67dnYm4YUJmUjlxrhh-6mbG5tXpZLl9sNA&s=10"
  ],
  // Columna 3 (64 URLs)
  [
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTuX1gdeaXkzAUHB_gnWYwyBditcWrp4lVKon8xjreMHA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQjzsB0lzrax4evyRVl96-mz__Q2Ey5wuwTOtMHyz3vpw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR7sxs7S5dAUJoBXgc5bZGGXc9T9jbv2nNNycSF7PAhpQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSRMFDBeHCocHgTnf0cN65bk9SZcv9HGBiSGTJlgKM8jQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR57AJIjYdu13cu4FwNsbmrxN5YxMer7l79S6eD9Bo8UA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTWZM9XCzWiTJN0e1FIdzy5T4kTNLM-DkCos0xJuzM7_g&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR_9k0mCXkQeiRuw4pA7ktYhtysPKR3pIXDvpLYOFVf3g&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSGXWnnGxD1_bmPAghZYB6cT7AYDxW0PQWUx_3lreU2rg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRbnI_zHR06MdRgNazMTmlFu71fR6QsFZz6QKuWtbZo-w&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ6WxQx37NMBwyPMZcuCFUiiQXt45UJPoXp1snWdF5DkQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT6pkX0B3VGA3Fg2Vjmtl_q2_j2YF_ftZ7TjScYmgeLhg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSNLhJszizNQBYXJWtFU2JxFUFcTrxLBl2g9djVkcCS9A&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTC-rdX-xxl2DsY43KT2SAcq0KugjboOPtXHsIiJQAynw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR22KSLak43vSEKWdl9JidRW8xtesETjPyP5-Pe0N_nFQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRvz8jedOyNQ2tbre8FOlU4bGTpb2PCo1lT-ldbezbriA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQVaVfVb5_6z-gTHWzxeQvshHpVdbAhtOC73t-jn-yKmw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTIv5A0bkQ7Iedfx6HHq8j2m_QGXWN302pkP7PYip__Vw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRjnla9vuhkTrIxuxYF5WNenXyAkQ7CrTkyzJUA2-Mp4w&s",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSuRGI2RMvjAEvMZRy8-6Uj5DeGMbBR9IjFYZ5qAmotLA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS7ojgGl_1ZsMbiHMjYL5qVYiMVcLA3opRUWNejpkdpVw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSAW-9o-faUmoUJd11nEw6BUACazg4NlrZHqMppZnLY0g&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcScK0alJW5LfY6mRShUyACa29JLbDw86v9UrhBRKtVbKA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ0l3nxJySfsdVvM7cK8Vn5krAP-zT5tTT-wDOalV5kFw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQJU_XDc5eJIOT0sqdjtiBbv4WG0wbV6H7TB3bZB1kdFQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRjIWr2eYBjwRcR0-Lqb8KItQ1fm-kcNzAsMQFmRgq1mw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT3EMKlV6_4_58_9tIIjQD2l_qDnICwaHs85r7ZwvXmcQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT1irGEQljZj68M-vxVwi2I9mgQeBD75e-12jfy84H_wA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTc4h73qP17otgMe0nbg13pYj9OP6Pko2CV2RzHLSPfXg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRbja-Q45wmgQkrGog_3EasBrvjSSBALnOWncCPP_C8yg&s",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS6e31ORDCeKs-9F5PWcwt8X10NMlp_muhI60rxEPW7XQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT-0WRLzbHyYJBWDV5KOrfA3R6QjDzuhBYdqf2-cAVMGQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT-gozSF4olaNpigGhQ7WHlaTprxcIs4IENs1U0ZHb6BQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRPBuxbKJtslF36FxPLmOQiRX9yB688y7b2I248D1cOhQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcROhgKI3Vlne70F6PgjUQVnQXMIpdwCdhSWE1G90lSDQQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQTm8H6ptgmNNdsUudeqzCJvOHZmlla1Y28vWzeqEOPZg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTXZoNFOdbbnJelFIu9drGa6vecBsg70ZgykjaTLkRIQw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTFDU3ZPUPFjl9QXC0ZA4IHQ8QdFFlIiCfOtitfX6WSXw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS_5mkdyH6PBDA6DyDkjSVQsXO-uzYmTuPiHZDTQVJHQQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTAkTsIqR-Pc4uZVN0dF-c6L1jsw9pshrxrMbbZnnRNZw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTeSZl5cYxzSoPoejQH_HKBrh26VnoeyUJ9b9LurSoImA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ9bF3gYgBY5eEDRUtBKOgnKzujrMEWwF8x3JLjmHC7xg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQaHyEIa-fWvBGOHV6ri595XCDtucv8EjXmGqPC4ugICw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTleSOMmWRm50-KVvtW-FJxY_mLoqOMpA5rRLoWeyvt-g&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTIdtoRQUVeLkbl4A-35pSURvvHaH648aCkPAndikdeww&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQFn-odkcgRPPVVWKjEgfk_W61_Z_IOpGUidbGQaL4KAw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT1jssYzwbzNitPF06Iurr51BDPPIsLmSk1HDJcIm4LbA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSh6M7ekvkYT5B5I6REqg5DS7WOb0TBrI0jHyzWAJ2-NQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS2WafQmjL6zDsd0TsUnSRY52XK4ozjbuAhWv8kMwOFnw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSmHH3h1h5D-rYOgoOUqTHbE1K7anrEaJFZGz8fYNZZZw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSmeO_HaEsGZpRBEspw9CUGKA2VZ75dxwMC-9yqIvCCJA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTBvVZ4xTwj6LXuhxHf2AWtWTSS5rjymL9o2dPAfzli1A&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT_FwujLSzilx6srZejjPJkeShtARoOc87YYD14ih1iNg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT1xLzJmVUID_h5QU64vtjt3hYfqf84LhHtBDxEFELxTg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS2TcgDIaumbxf1D8pqL-Q8WF_rCe0rOADCPFScN_Y1Zg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRy5AgZQpYOasqns4pDpYtkABWAcBEstyMxo-jr_1FLDQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQQ2EbGWMx4vmLhZ8nqVa200PvxSKaY7I_UCfDLzmlaRQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTXk0uX6JBXitH3uWvsx1m_sZcJF3x-kbCq8V6i3IvhJw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQvZ0wT8U55w1xe0DOJtrO5olwEbPxAR9GWNkFLXB3w-A&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQIuRS0QjzONzA-XkXR4hO_xB-T5h6V1N1n_yzsI2rgiQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQORDTAyXh-rGNqEIlDdC95AuAlSfGDAn1KgqsQVXcrEg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQIFO2r_9UCpjsz3fVMLee_Ukp9nJibr4ODxLD6LIkosg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTKFj7y0ZziebonBoqrP9I5ZhVaJrjP6SiVoMchvEXOxg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSgeS1WwV1g6jUJ8LsJyscGcpIVsoipZA7JZPeLyIAqhQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQn7pUGs2qatLGTecFiUPBUvZGFVKSjNFlz19kWdD7yEQ&s=10"
  ],
  // Columna 4 (79 URLs)
  [
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR0BuC-scQXL1KQcM91lop-Qh8rhv3DlMfZnoexY5BGSQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS2p2YxuKc8p_pByeroOCF2286jbZ2JxkPtcMuA3K0WhQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSyr5sr__jLpsd6F16sVKGB0jNuRNlKWrOkdpDczN5jjw&s",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcScYXCY46mdT9J6tmu7TaqXErvzkThJJBykg1dTOq9Akg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQzJLOgBKNwmPjjl-wEu3xrZ-y5vyzYE57pDBwqGeMpgQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRRU2MHyasD1zd-UJXLkmEiYIL509GTUK7znEgU3DSiZg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ9c9n_Ya152wn4LQKCoVJmta29rDyzNFMkxLw2JR4rCA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSKOomrZDQ1hffsIhAvam23hspFGUFma9tYzU0iqkULUg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTjDtWs2cxZIbWrwwNN1QdBjkTmVaaLv_09pU49QSrZYA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSILqULPpxSqs4FYvPPe4xPmhJXzlpj3x2WsV0Ajg7l0A&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQOLoSc-c1DRhyMkba9VqxvUNzF4CjvmFCK52pzVg1KxQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRPI94_mdphU48RUdrHIYaBBjMENR1Q8I_8x7yJf2drOA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTk5mkIg8M4s8oarRd5YVhfMxPhRQfG4rhY_d1hMjsW1g&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSFxoKXA9-yEoWCx9g3dSQHiP24_oCBkilKR2JITKFH2w&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTha8qHUizpv9doEA1x2vkVhSltNWv1a_PVS-85QEHB6A&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRRtQpMLqHaXrsPvE2KYH9H9p55XrFcQH3Dw2WfRjBAUQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTtso-k4IW_PLvhm-gjSvWFgyppUR1DGRk3ie8bXk8Bvw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQgFQUeYMoeJgrx1DmAuymUGR6fFQAOiRB4L7LDaPqbdA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSCZi4qeowllPwzKk6AEDcoCKM9qtvWuH_N3DhTf89z8A&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQmQ_3dK76G_mHoxdKr2Pz-mc_RvtwpwN4UHRD_K8gpCQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQme6lSEIZ6qvzjEnOYs7VXngAN-B6LODzwZ0Vfr7ArtQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTzLmVlWJDL7UkiIAV1SAGxweTK1_uITX4Ax3w9Mp91TQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSkxunX7nKRk23xpT14HWOq-ekUl7oT2rl1JAgpW5Qdhw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRzkN2_1mLkHi1NhA1e4uhfKgrOT2_6WQD6kszmfMDhTg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcScb1g4zeSUVbVfB4euL3pU8UX4qmdNZAornkytFVk4-g&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSuC4MWbrDOQHcajDZ21kARy9lp2rZQPuQNjrOkG_ou-A&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSQjlPCrgvyODE5f0viQOFLoH2xPtx0mhJg1SKd2uQQTA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR6EqTJ3FR2glXJyFIkPkkjCjIS2Va1AdhDo0Up7G2ZXg&s",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ4nFWMR8PvUcpb57K8BTBm8A1pn-MDlZAb6wG0-JddNQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRdhH6U3UthRm7s0hGC1VQIu4VOESsSArSNlhFdu21zSg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTuJRo3OUVWGu9lEcEDURongPbUpQXVN4kLK1Da5ehn9A&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSvzkQef7S_Zbyt0D8spWNu4_pkGd6j4PE2PUEHuyq9GA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRjhifmeHswK6MUCKkvFEeDxT5vb_wKyY749RItkShK_A&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQU5sg3us0jxgVN4iEQdWXtfnh6o8MlvkxuArDGukVgdg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTIUiQQfDVNsERyZqLtJjmOQRFLXRWvaX7Srsj1GhKrGQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRs6Jd3qaVfiYbx9MvAzg7U5wT80tgkumNxTejJAUFXeg&s",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSVrdyKZJoGZsKXzSL4gDrAn9QkYhwSFebSrKRZdDMcjQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSJpqDAyS0X8Fag6HB_rkfPwkPIIb_wXmoZNI7Nj4MJZw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTBdD7246MYaTPkJIT_YueBhKPaoVPbwVQoIRq-vdKeCQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcStAGvABtmJEwdYhtWQV_IxNLrgej87G18heah5WUnLxA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSdtCtELf5ZbKV6P6UJRt7Swe_wmLZExqgtUKPZfuV-Uw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTiIDAt-ulqIHo3meCLxt-3tFbe94nzKJLzSd7JNX45Vg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRkcIFqGfXVhq0WuPaJPDjFko9fPyp-CoGpPq5XQkGpBg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTSgXpvzGtGUK8sQ7zESJ92CLwBCAbVtMxg0uweea5RaQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSpirKTbLHyBLzhZdivBxx0j0jQE3iT7Rb3vfZt9q4lMQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRgq5el4Vak2NoMByHh1u8ytJorZiXAS9nVMRqN_XaBDA&s",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTDwQRpWNn9JsRodi3A1pDbn3zH409GExc2As1ZKQlQ_w&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR6ezq9tIpOfJwmISwbbB3X7Y9qbPnPqKnRJhP1mxUGHg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTu-Ip1n4nUw_nVH4rK4JaLETCdgT1rsW9KiS9zX92t_w&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTsksHDwkd9s15o_ItUVZPqphRzSy2RMO9qhVNGf81Vxw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQMMzyCr6oAmRi6ULeQiU4mXZeVQDUkG90m51ZSAhvAkw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT5nk1nBPHeJ-o2pg_wLO04fi-ZABHtfUd6OR9cyICVZw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSp1xQAqcCSxqBS8gIEKoKI-Ba579Qnu-ACN83JB1NS8Q&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRtet_wwxVwZUX5kWJJFfmvxybsv_-1tjn0CKjnk6PPBg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQr7cxsGNW6eOZ9dNJBCjM-ZB4wX81_9HCAYQlWx7UuGA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRxQktSpMlxHyG4ChIN-TLKr1BxJLO1QdLPQ2wQOOZ7MA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTJhuXRz6KnthrHKc5xi1UnP7p0CoIICkErfP0MaIZrKA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTgeUe0fi_-lsZw90PLRBr-tqZQ72I_VbWlC43ODU42yg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSXl4rrj0lovoLldJDVcjTHDTZ2wAy1bPBWR7D9R0BFGw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTV0Om9FCQJQjAc7noVcRkT5Cw1zyHMjUHYs5MRNXRvbg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRHgSJj9fYu31Pr4jf9bXNFHVjmuMNOgD1uj-gwPSNAFA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS7QKL3zHV5dniNwIuSU4FNNjRmjVsvkYsHRyB5OjRf6Q&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRrMmav-WKxOvPD3Y-jZxWpoqszFUIR71m6xvBJAcrsAA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR_8E0XPJljaU5kL97gOmC5WUWawnsRQ3CagavSB6Y_Ng&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTaVAEnX9T0CxiEcQRIsOy8pT5HVXf9VE0h_HylNK91AQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSEKV11MHmsNr2RfgT1s4VNhn35mTBUpQoDvsFQ6Rzakg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTtkAeyCrTsf-2uydJ9x0JTzqoEd_MlvcNVeldnrs2rxg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT2TGldjwx2wjkS3XYJT-EkNkmWzaViEdg16OhZGu7KQg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRclMY4zX7ZHl5Daa4zvAVX_Yb-t9SPdQJqPMguOGsSwQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQmIOxFUrEbOJdeG3vWv-FCvE88wJpWIQ2fqo4U6DRMXQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQlhEWP9jS1Fx_Wkb5ZnEmY3g9Wxq2TTw8KkJK_7WZ5IQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTLjQIhJEmwKsG9Wgr1mg_U9L1PJAw-Vq25nsnFVpH9og&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTxUjUWXY4L4qoyREV4gVoBTM-NYoaj2skNiIjOOnZOtA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTjxtrtilchTyYj6wItBEX5P67RLhbyBUmdHj2jMn-EHg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTHoe_AgQn2NQFn4zQr2oX5XAiarpijjSG_HTWyElALSg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQUCzLKYPSvGEN39W0f9jP5_ilt9rd8GKPbVyz4jZIdVg&s",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT3WvtfvTT66cszjsMa_AG_BXADJTCrKS1XIEpnZqFKzg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTxUmrAPWWNAaT842bndFGvo-NQOWW89T3VlOfKRLh3ng&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcShRpkFvTvMbq2KnmbVG03oQ5LD-Xu6ceIhiBz8BgM5UQ&s=10"
  ],
  // Columna 5 (99 URLs)
  [
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQv3hWGsZj0-jbM0w4RcPh6oOzAmNenE6e6QC7cEUPpbA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQTVdtIS9r9kx66BKEy17mGNbfrLijHJnnrQnJfKoGooQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTN_qnvSr9a3NkpFqS0AGnDoJIFRNYVl6rP7VQ-6D9vwg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQHvjYiuXR1Jd1AtGSBvtTY0kchfPg0TIYsqqjXsLYIjg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRrt9AJzLe4OP3DW6gQ9yFxIgF-Ka3x_xMUKxtGzRO5iQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRytUheGSXxQyh08XelNR3p-x3aSjexqpXNrhInxP1dhQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQSYfThitd5-IDy1TQuY7aziKBbGvcqRELMo9zGvcUgnw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTr4Bhla2TODtN83_D1UfPRQql_ieeVlj_Rop8U8c-bmQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSXMnu9i8G4CnEZTvUlUDxPShnYjqPPlH_o_sDLnhbI4Q&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRUqp7eBGDy6VMLTOdIoyBxQ2wdurRwvVFcwXjF3EDthw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSDqgLGgpI6r3X2kfiVPGu8Wq1cuZ0wTbpJlq5Gu2HG1g&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTqFuomLfUN1B4Z8urVa2emKs0QdmiPIxZTCA7iEQ7KgA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTRgo-KRLeMPw0t9RGtoPlnqQUc8DOGuUTI-pphbNFDfQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ7YtX18iQPe6yI1WitULvteMPzu5PrtV29NvlyZ2fkMw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQS5EFvkj0zBWyC_eG0nszmuWeBg92bkx01U6PnAgF6Ug&s",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ-SEcS9fU21kdl47Y19K-aQ5zJA_s4p1cIOon8ol1J8A&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTpZx5Zf0LETyMXIGhprUdh_sz0Io1GP7RJ-CHYYoIPhQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRACmsWfD1jBc6HNavS5pzugztFo2bDLA_lsrWbZQiB8Q&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQVZS2Zr1Fl11QCwvEekpLMeuuefBbz1sLFUSB1kINASA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRVvoggMQNJGwjAhL0UOYcZvL2OT8qy7I_lVfGAOp0UUg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTfYMxCVDRYJysC47SUzP4c4j3Y6vrJXQbGJfGWHG7QtA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSEj3xPhnOTG4L3uOeNjEIcyM3AosmN3xgJeFzDOebuww&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ-8FItMMOhbJKFNluvzBgArAR9OH94cezB0nftJVq9iQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRY8SiYsXNuZTJEqGHqnIjDHER_L3yUdcelPN-_LAq06g&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ0v19tvA5qMiV80-ZgDJ_f9N9VTm1V1bxLf_r9XohcUg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcScMC4HQzRYbX9CAjvhyIVk2zFSE3gQ9pQeCWu2j5mr6w&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRXp7f0SBj8-a1tTq6LniW9gFnKdkt5xfYXTpfkIY1XWw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTuf8RI5lyGslmAKsWOXlYQAIT4aRTBm0uv46k0YZHmxA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT8kfSNUxes2VU0TQ7lIWZLAV-PfiJm5pdkCwLZMYIA_w&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQbi1Bfzn39Kx7wiE1RD0awwl65KM8D3CQ8b3mQjDzU8Q&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRtAIccWqK1WKS998jLHyAVCpHB9IhKTAAjgh1FDsVyaw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRRCt6VREgKLn6LaD7ufguFGFMioAHeEsUfOPAmawORGg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTPi4Kqb324QcfRilBQ4QKcPSNwBe1BGnlZMW0d0snXmQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTbbyVztxeTxCKxa9vyHzMJ58x_XhviBVU2CQjaEjKW2g&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSZaBTSDlwt0jUsqjmMZEom5vgiP5cNLIMX5Ee17hfzKA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR03CFTLd8p00RBvb2DxGu6NJo34aRZHpmtTrzAlKYdgA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT2iTkF2KDK_jA-1Qjf6gENIFqo6cSRhXyhrd4iyysbLA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRPj4fAsh6rZ6K2ZqjtVA4bqUvy3rC7T5YDY2NkCHLuYw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ3ShYWg_rl18sKAnKgpBEyiwGwT-sMfpRg4XiabN9mGg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS0fVP4JlGFD1FG0OXEjrTruHJPAAUcCR29oEjdThei6w&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSIIUvyODseRDKXl0ha0XMxQ2m57ST1QGSikiggwb_WdA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQssvXJ1WCDu8V63YrqiF6Ms9rh-HVoQeBLctKhTaxgBg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTKGEtcOT6foZ8a0X26UoEIvc_Q-MtaH7CsQvSmUi8V8Q&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSJsO-tHVp0it2Yj8dotOdGX3r3rfmUJGUHfOkojnZckw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTXELawGkFBWbVO2lk5dPGpyjPs1dzND8iLbDTs1eMYNg&s",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSSiuxVMN6N0gTcJeGg4ivGh_xEH56b1zl8Z5UGMfDNnw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRMMbqkQWAn5UC9GYgf0E7bfZEUZXNMA3dCqRubgmGPmA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR0PW5elsB5VtypsR0wTuldFjWMYItqGwScQLb8niHyTw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQAdnAFaX8hzXLaT6OXglf415O7i05J6aonAIBc4mFBVA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSlvI5G2IeEQdDdCjHbUwjUDItQyr5f2TG6EUxZdu_IwQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR24RLumjKg_bZhB0WX2Za2pQCrqg230IKaRiYf35Tg7Q&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRcX2vudmODDffXpDwrsDdpjN-lMLxXbZDrg-FKTN0iTg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ3pHWB5-GWZU7y8wlVyxS3ewnL-ceuOdmLB5xDJnGGkg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRrDl5RLuysSzzFhNTxIPZO9ozZzPLTOuS8dOyE7NLiDA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRsrUA0K-m_Rcy4B_kyDdKJD1cJ0-N4ZXJ0il_p2kbaUQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSr5hyDYQIG0X2CjZAAym_S5ROSMdmxzsPXxcxApMUDeg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSmJV28qq_uDjiw0bcor_-yHaKFZvFE2wg0dGEEhER9TQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS4R2KzHAT1mFhEkwD-0NEa6h5Kl0N05dOjpOuXr2yqrQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTdozkvWK46u_KhEVJD8PLrQpKgu2AHGIKYszwjXtDcRg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSUhhieukN0esOeQzc6ldUVA55gKMfaOhihSMdeyuXuog&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT2wRqvE5A1rXdeuHIiMJV5-RodkLiQJuASNXtltIL1CA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTwuGRyrEB-JriLOR9AGfVO0OR4Gy85HKl52cSwoGhcqg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSuZLFbdqfKH9k-o9EAHhNNsr7_k_hpxHiplCDmpBBedA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ1v_z0yNDQh4rr0AaH2xEzi4YLAMzzpd0RhajDV09Ufg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQTm-rsdg4gzYEJKURKM6vo2itddpOgozVdWNgYW1QMjA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQSoc531echmM6OfMDKK6A06uiYHu8YqpGhz3FAz4eTMA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRYHQbP-SDhn1BcKcByf9EgAlxEYuIbHvnzEqcQGXttKQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSfS5MhXFBoWZWeqbci7Sz3kXeyp7C2byuATJca-3wm0Q&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSgAM2lDwJobE6V0VueF2rvp7YFekLro0LUxNjBpfkG7g&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRDv0B6ct_OaGPgxfO-b3_0TX_QP44naevZPsE28xPj9g&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRlU427Vk5zMjQEKmImDxaeB7bweEB_OrWtcs28KkkEIg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSTYwc_Z671egfUuRmviqaVeA_K9iUQKIQ-62BFXVzZIw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR3-VjVYwL7g75jKuptOIMN1ghhRlT4t2rqdBr2L-6ptQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ6gfxwiPhJwr-tgvNm0NNijyifrVWj9PnJqyuLLfiYTg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRI5x0_5TE7AAgD8WEyROye89cVieT9ymHsSUy9YqCBew&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRmeaG9uIdfHVOH7WRufsQuI6ZW1l9z4UoluED5ExtVlw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQFFyUVu9eFZGumFyfGxEnVvEEqEIEtfiY2_UVz_gpvHw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRlD2gIEOTtc41BwQIq16Wm7xLFBSjnuWQKjMhusfaXfw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR6XC_pnD7Or4BjSemBYWNvuJpDQzF7rrIeZ80jFRulfA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQobFo7PBtVUO85WAmDwn2JzPCQKSohEqduoU89p2mpNw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT0oWY6xX4TaeLDhBeff9csGn1GiGFzpofG1VuZwaAFxw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSK3ECiDZniS1rf0g7V7CUUIfqa_zAWULxkLph7wNAZDQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQZHXzQkJvGugsiDzEc825WxRudZLUs2j0cHniTKop8RA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQEwibr3FZEyGcU9fjynpGYSzXRajS9_Luig1LxAsrgPg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRu1bilLNFxZtS999m_Fpe6TjkjrUWI2F0xOPw23NlZ2g&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSm9DsYQ0wb-BQTPzjI5XHoGQW1olOijoD9MG-d1Zn2GQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRMGfpYZbT7D5TkQCSbHzbvGIRUVqJMzdpRYicSrBXmGA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTPPcEqETru6Js5TqmgMB3cM4akygn8mrAq-wnyAdPvYw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRCcsqxBHoq4WZTLA2-duYUfrp6tkTr6itS6gfRv8veSA&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRSKotERnYuf3lJw2ye-Kgtj2nRBeUoTIcmUZnwoNaNUg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTD_nv_gJwhNvA35o8XHr0Ms0HKkRB2bIh0m1R-86fpaQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT3Hx4IS6-yEd4SWdXMAxrfA06YAL1GNSVibAaQD91RtQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQnwjmwEZFLapFYZ75w3TNgw3WsnlOgg9OT6kvNe8HNtw&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ8KFT1GLRce4hiRKY6SyIO70D-W5LauTQSDqi6FMLi7w&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTB87Ny601oXbdonDNOJENdMKEVXa3mMWDJNo0MEWtNwg&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRTcrdhb58Ugrc-xpcfl2rOsoIcVuhG2_zjI2zVso5v4A&s=10",
    "https://encrypted-tbn0.gstatic.com/faviconV2?url=https://es.xvix.eu&client=IMAGE_SEARCH&size=16&type=FAVICON&fallback_opts=TYPE,SIZE,URL",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRRU60nPkpV54I_CRKAiw2zVH3AqaMHA0QJQZysfaDNvQ&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR0RQ_RHQtid4ZLAzkSbhKZkQZG194lbyoIKyI6HR_DbA&s=10"
  ]
];

// Límite de imágenes únicas simultáneas (6 cols × 10 tiles = 60 en escritorio)
const WELCOME_MAX_UNIQUE_IMAGES = 60;
const WELCOME_TILES_PER_HALF = 10;

const WELCOME_COPY = {
  es: {
    subtitle: 'Bienvenido a tu estación multi-pantalla personalizable. Combina videos en grilla, galerías laterales de bodypics, frases rotativas y audio ambiental en un solo lugar, todo directo desde tu navegador.',
    btnStart: 'INICIAR GOONING SESSION',
    btnAbout: 'DE QUE SE TRATA',
    ageNotice: 'Acceso exclusivo para mayores de 18 años.',
    privacyNotice: 'Tus links, archivos locales, historial y respaldos viven solo en tu navegador.',
    btnBack: '← Inicio',
    slideSkip: 'INICIAR GOONING SESSION',
    btnPrev: '← Anterior',
    btnNext: 'Siguiente →',
    slides: [
      {
        badge: '01 • GRILLAS Y PANTALLAS',
        title: 'Arma tu grilla multi-pantalla a medida',
        desc: 'Elige entre 9 diseños con 4, 6 o 9 videos en simultáneo y hasta 2 galerías laterales. Pega enlaces embebidos o arrastra videos desde tu computador.',
        tags: ['9 presets visuales', 'Links + PC Drag & Drop', 'Preview en laptop'],
        visual: 'grid',
        imageUrl: 'imagenes/Grilla%201.png'
      },
      {
        badge: '02 • GALERÍAS Y CAPTIONS',
        title: 'Bodypics y frases independientes por zona',
        desc: 'Carga galerías laterales desde tu base online en Google Sheet o desde tu PC. Cada panel admite sus propias frases rotativas y velocidad.',
        tags: ['Google Sheet en vivo', 'Fotos locales', 'Captions independientes'],
        visual: 'bodypics',
        imageUrl: ''
      },
      {
        badge: '03 • INMERSIÓN Y CONTROL',
        title: 'Auto-Focus, pulso BPM y atajos al instante',
        desc: 'Activa Auto-Focus sin huecos vacíos, pulso visual BPM y synth ambiental FX. Controla silencio, interfaz y modo pánico con una sola tecla.',
        tags: ['Auto-Focus dinámico', 'FX Synth', 'M / H / ESC'],
        visual: 'controls',
        imageUrl: ''
      },
      {
        badge: '04 • SESIONES Y RESPALDOS',
        title: 'Guarda presets, tiempos y estadísticas',
        desc: 'Controla tu reloj extensible, registra edges y clímax, guarda tus sesiones favoritas y expórtalas en un archivo .JSON cuando quieras.',
        tags: ['Cronómetro +5/+10/+15m', 'Historial local', 'Backup .JSON'],
        visual: 'sessions',
        imageUrl: ''
      }
    ]
  },
  en: {
    subtitle: 'Welcome to your customizable multi-screen station. Combine video grids, side bodypics galleries, rotating captions, and ambient synth audio in one place, running straight inside your browser.',
    btnStart: 'START GOONING SESSION',
    btnAbout: 'WHAT IS THIS ABOUT',
    ageNotice: '18+ adults only.',
    privacyNotice: 'Your links, local files, history, and backups stay strictly in your browser.',
    btnBack: '← Home',
    slideSkip: 'START GOONING SESSION',
    btnPrev: '← Previous',
    btnNext: 'Next →',
    slides: [
      {
        badge: '01 • GRIDS & SCREENS',
        title: 'Build your custom multi-screen grid',
        desc: 'Pick from 9 layouts with 4, 6, or 9 simultaneous videos and up to 2 side galleries. Paste embedded links or drag local videos straight from your PC.',
        tags: ['9 visual presets', 'Links + PC Drag & Drop', 'Laptop preview'],
        visual: 'grid',
        imageUrl: 'imagenes/Grilla%201.png'
      },
      {
        badge: '02 • GALLERIES & CAPTIONS',
        title: 'Bodypics and captions per zone',
        desc: 'Load side galleries from your online Google Sheet database or local folders. Each panel supports its own rotating captions and timing.',
        tags: ['Live Google Sheet', 'Local photos', 'Independent captions'],
        visual: 'bodypics',
        imageUrl: ''
      },
      {
        badge: '03 • IMMERSION & CONTROL',
        title: 'Auto-Focus, BPM pulse, and instant shortcuts',
        desc: 'Turn on gap-free Auto-Focus, visual BPM pulse, and ambient FX Synth. Mute audio, hide the UI, or trigger panic mode with a single key.',
        tags: ['Dynamic Auto-Focus', 'FX Synth', 'M / H / ESC'],
        visual: 'controls',
        imageUrl: ''
      },
      {
        badge: '04 • SESSIONS & BACKUPS',
        title: 'Save presets, timers, and stats',
        desc: 'Track your extendable timer, log edges and climax, save favorite setups, and export or import everything as a .JSON backup anytime.',
        tags: ['Timer +5/+10/+15m', 'Local history', '.JSON backup'],
        visual: 'sessions',
        imageUrl: ''
      }
    ]
  }
};

let welcomeLang = 'es';
let welcomeSlideIdx = 0;
let welcomeActive = false;
let welcomeLastColCount = 0;
let welcomeResizeTimer = null;
let welcomePanicObserver = null;
let welcomeCachedUrls = null;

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

function getWelcomeColumnCount() {
  const w = window.innerWidth || 1280;
  if (w >= 1440) return 6;
  if (w >= 1080) return 5;
  if (w >= 720) return 4;
  return 3;
}

function shuffleWelcomeArray(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getPreparedWallpaperUrls() {
  if (welcomeCachedUrls) return welcomeCachedUrls;

  // Barajar cada columna por separado y mezclarlas en orden round-robin (Col 1, 2, 3, 4, 5...)
  const seen = new Set();
  const shuffledCols = WELCOME_WALLPAPER_COLUMNS.map(col => {
    const valid = [];
    for (const raw of col) {
      const clean = String(raw || '').trim();
      if (!clean || seen.has(clean)) continue;
      if (/^(https?:\/\/|data:image\/|\.{0,2}\/|imagenes\/)/i.test(clean)) {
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
  const ratios = ['3 / 4', '4 / 5', '2 / 3', '5 / 6', '3 / 4', '1 / 1'];
  const rotations = [-2.4, 1.9, -1.3, 2.5, -1.8, 1.2];
  const shifts = [-4, 4, -2, 3, -3, 2];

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

  const urls = getPreparedWallpaperUrls();
  const tilesPerHalf = WELCOME_TILES_PER_HALF;
  const durations = [34, 46, 30, 42, 38, 50];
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

  img.addEventListener('load', () => {
    img.style.display = 'block';
    fallback.style.display = 'none';
  }, { once: true });

  img.addEventListener('error', () => {
    img.style.display = 'none';
    fallback.style.display = 'flex';
  }, { once: true });

  img.src = cleanUrl;
}

function buildSlideFallbackVisual(kind) {
  const wrap = document.createElement('div');

  if (kind === 'grid') {
    wrap.className = 'gc-mock-grid';
    const sideL = document.createElement('div');
    sideL.className = 'gc-mock-side';
    sideL.innerHTML = '<span>BP</span><span>IZQ</span>';

    const vids = document.createElement('div');
    vids.className = 'gc-mock-vids';
    for (let i = 1; i <= 4; i++) {
      const v = document.createElement('div');
      v.className = 'gc-mock-vid';
      v.textContent = `CAM ${i}`;
      vids.appendChild(v);
    }

    const sideR = document.createElement('div');
    sideR.className = 'gc-mock-side';
    sideR.innerHTML = '<span>BP</span><span>DER</span>';

    wrap.append(sideL, vids, sideR);
    return wrap;
  }

  if (kind === 'bodypics') {
    wrap.className = 'gc-mock-bp';
    const row = document.createElement('div');
    row.className = 'gc-mock-bp-row';
    const lbls = welcomeLang === 'en'
      ? [['Left gallery', 'Google Sheet'], ['Right gallery', 'Local PC photos']]
      : [['Galería izquierda', 'Google Sheet'], ['Galería derecha', 'Fotos locales PC']];
    lbls.forEach(([title, sub]) => {
      const card = document.createElement('div');
      card.className = 'gc-mock-card';
      const tEl = document.createElement('div');
      tEl.textContent = title;
      const sEl = document.createElement('div');
      sEl.style.opacity = '0.7';
      sEl.style.fontFamily = "'JetBrains Mono', monospace";
      sEl.style.fontSize = '10px';
      sEl.textContent = sub;
      card.append(tEl, sEl);
      row.appendChild(card);
    });
    const ticker = document.createElement('div');
    ticker.className = 'gc-mock-ticker';
    ticker.textContent = welcomeLang === 'en' ? 'Independent rotating captions' : 'Captions rotativos independientes';
    wrap.append(row, ticker);
    return wrap;
  }

  if (kind === 'controls') {
    wrap.className = 'gc-mock-controls';
    const pills = document.createElement('div');
    pills.className = 'gc-mock-pills';
    ['Auto-Focus', 'BPM Pulse', 'FX Synth'].forEach(label => {
      const p = document.createElement('span');
      p.className = 'gc-mock-pill';
      p.textContent = label;
      pills.appendChild(p);
    });

    const keys = document.createElement('div');
    keys.className = 'gc-mock-keys';
    const items = welcomeLang === 'en'
      ? [['M', 'Mute'], ['H', 'Hide UI'], ['ESC', 'Panic']]
      : [['M', 'Silencio'], ['H', 'Ocultar'], ['ESC', 'Pánico']];
    items.forEach(([k, desc]) => {
      const box = document.createElement('div');
      box.className = 'gc-mock-key-box';
      const kbd = document.createElement('kbd');
      kbd.textContent = k;
      const sp = document.createElement('span');
      sp.textContent = desc;
      box.append(kbd, sp);
      keys.appendChild(box);
    });

    wrap.append(pills, keys);
    return wrap;
  }

  wrap.className = 'gc-mock-stats';
  const timer = document.createElement('div');
  timer.className = 'gc-mock-timer';
  timer.innerHTML = '<span>19:42 / 30:00</span><span style="color:#ff85c2;font-size:11px;">+5m +10m</span>';

  const bar = document.createElement('div');
  bar.className = 'gc-mock-bar';
  bar.appendChild(document.createElement('span'));

  const kpis = document.createElement('div');
  kpis.className = 'gc-mock-kpi-row';
  const data = welcomeLang === 'en'
    ? [['12', 'Sessions'], ['48', 'Edges'], ['.JSON', 'Backup']]
    : [['12', 'Sesiones'], ['48', 'Edges'], ['.JSON', 'Respaldo']];
  data.forEach(([val, lbl]) => {
    const k = document.createElement('div');
    k.className = 'gc-mock-kpi';
    const b = document.createElement('b');
    b.textContent = val;
    const s = document.createElement('span');
    s.textContent = lbl;
    k.append(b, s);
    kpis.appendChild(k);
  });

  wrap.append(timer, bar, kpis);
  return wrap;
}

function renderWelcomeSlide() {
  const dict = WELCOME_COPY[welcomeLang] || WELCOME_COPY.es;
  const total = dict.slides.length;
  welcomeSlideIdx = Math.max(0, Math.min(total - 1, welcomeSlideIdx));
  const slide = dict.slides[welcomeSlideIdx];

  const counterEl = document.getElementById('welcomeSlideCounter');
  const badgeEl = document.getElementById('welcomeSlideBadge');
  const titleEl = document.getElementById('welcomeSlideTitle');
  const descEl = document.getElementById('welcomeSlideDesc');
  const tagsEl = document.getElementById('welcomeSlideTags');
  const visualEl = document.getElementById('welcomeSlideVisual');
  const prevBtn = document.getElementById('welcomeSlidePrevBtn');
  const nextBtn = document.getElementById('welcomeSlideNextBtn');
  const dotsEl = document.getElementById('welcomeSlideDots');

  if (counterEl) counterEl.textContent = `${welcomeSlideIdx + 1} / ${total}`;
  if (badgeEl) badgeEl.textContent = slide.badge;
  if (titleEl) titleEl.textContent = slide.title;
  if (descEl) descEl.textContent = slide.desc;

  if (tagsEl) {
    tagsEl.innerHTML = '';
    slide.tags.forEach(tag => {
      const sp = document.createElement('span');
      sp.className = 'gc-slide-tag';
      sp.textContent = tag;
      tagsEl.appendChild(sp);
    });
  }

  if (visualEl) {
    visualEl.innerHTML = '';
    if (slide.imageUrl) {
      const img = document.createElement('img');
      img.src = slide.imageUrl;
      img.alt = slide.title;
      img.decoding = 'async';
      img.addEventListener('error', () => {
        visualEl.innerHTML = '';
        visualEl.appendChild(buildSlideFallbackVisual(slide.visual));
      }, { once: true });
      visualEl.appendChild(img);
    } else {
      visualEl.appendChild(buildSlideFallbackVisual(slide.visual));
    }
  }

  if (prevBtn) {
    prevBtn.textContent = dict.btnPrev;
    prevBtn.disabled = welcomeSlideIdx === 0;
  }

  if (nextBtn) {
    const isLast = welcomeSlideIdx === total - 1;
    nextBtn.textContent = isLast ? dict.btnStart : dict.btnNext;
    nextBtn.classList.toggle('accent', isLast);
  }

  if (dotsEl) {
    dotsEl.innerHTML = '';
    for (let i = 0; i < total; i++) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = `gc-slide-dot${i === welcomeSlideIdx ? ' active' : ''}`;
      dot.setAttribute('aria-label', `Slide ${i + 1}`);
      dot.addEventListener('click', () => {
        welcomeSlideIdx = i;
        renderWelcomeSlide();
      });
      dotsEl.appendChild(dot);
    }
  }
}

function applyWelcomeCopy() {
  const dict = WELCOME_COPY[welcomeLang] || WELCOME_COPY.es;

  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };

  setText('welcomeSubtitle', dict.subtitle);
  setText('welcomeStartBtn', dict.btnStart);
  setText('welcomeAboutBtn', dict.btnAbout);
  setText('welcomeAgeNotice', dict.ageNotice);
  setText('welcomePrivacyNotice', dict.privacyNotice);
  setText('welcomeBackBtn', dict.btnBack);
  setText('welcomeSlideSkipBtn', dict.slideSkip);

  document.getElementById('welcomeLangEs')?.classList.toggle('active', welcomeLang === 'es');
  document.getElementById('welcomeLangEn')?.classList.toggle('active', welcomeLang === 'en');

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
}

function closeWelcomeSlides() {
  const root = document.getElementById('welcomeScreen');
  if (!root) return;
  root.classList.remove('is-slides-open');
}

function prevWelcomeSlide() {
  if (welcomeSlideIdx > 0) {
    welcomeSlideIdx--;
    renderWelcomeSlide();
  }
}

function nextWelcomeSlide() {
  const total = (WELCOME_COPY[welcomeLang] || WELCOME_COPY.es).slides.length;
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

function cleanupWelcomeListeners() {
  window.removeEventListener('resize', onWelcomeResize);
  document.removeEventListener('visibilitychange', syncCascadePauseState);
  document.removeEventListener('keydown', onWelcomeKeydown, true);
  if (welcomePanicObserver) {
    welcomePanicObserver.disconnect();
    welcomePanicObserver = null;
  }
}

function enterAppFromWelcome() {
  if (!welcomeActive) return;
  welcomeActive = false;
  markWelcomeSeenThisTab();
  cleanupWelcomeListeners();

  document.documentElement.classList.add('gc-welcome-exiting');

  setTimeout(() => {
    document.documentElement.classList.add('gc-welcome-skip');
    document.documentElement.classList.remove('gc-welcome-exiting');
    document.getElementById('welcomeScreen')?.classList.remove('is-slides-open');
    destroyWelcomeCascade();

    if (typeof window.openAssistantModal === 'function') {
      window.openAssistantModal('new');
    } else {
      document.getElementById('assistantModal')?.classList.add('open');
    }
  }, 430);
}

function initWelcomeScreen() {
  const root = document.getElementById('welcomeScreen');
  if (!root) return;

  if (hasSeenWelcomeThisTab()) {
    document.documentElement.classList.add('gc-welcome-skip');
    if (typeof window.openAssistantModal === 'function') {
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

  window.addEventListener('resize', onWelcomeResize);
  document.addEventListener('visibilitychange', syncCascadePauseState);
  document.addEventListener('keydown', onWelcomeKeydown, true);

  const panicEl = document.getElementById('panicScreen');
  if (panicEl && typeof MutationObserver !== 'undefined') {
    welcomePanicObserver = new MutationObserver(syncCascadePauseState);
    welcomePanicObserver.observe(panicEl, { attributes: true, attributeFilter: ['style', 'class'] });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initWelcomeScreen);
} else {
  initWelcomeScreen();
}
