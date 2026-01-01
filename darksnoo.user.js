// ==UserScript==
// @name	darksnoo
// @version	0.1
// @description	Automatically toggle Dark Mode on reddit
// @author	gall0ws
// @match	https://*.reddit.com/*
// ==/UserScript==

const USE_DEBUG = false

const err = (...args) => console.error("darksnoo:", ...args)
const debug = USE_DEBUG ? (...args) => console.debug("darksnoo:", ...args) : () => {}
const tryQuerySelector= (selector, timeout =20, tlimit =2000) => new Promise((resolve, reject) => {
    const rec = tm => {
        debug("tryQuerySelector tm:", tm)
        const el = document.querySelector(selector)
        if (el) {
            resolve(el)
        } else if (tm < tlimit) {
            setTimeout(() => rec(tm * 2), tm)
        } else {
            reject("element not found")
        }
    }
    rec(timeout)
})
const isHidden = el => el.offsetWidth == 0 && el.offsetHeight == 0
const needDarkMode = () => window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
const getDrawerBtn = () => document.getElementById('expand-user-drawer-button')
const getDrawer = () => document.getElementById('user-drawer-content')
const nightModeButtonSelector = 'faceplate-switch-input[name="darkmode-switch-name"]'

function darksnoo() {
    debug("start")
    const drawer = getDrawer();
    if (!drawer) {
        err('could not get Users Panel')
        return -1
    }
    const drawerBtn = getDrawerBtn()
    if (!drawerBtn) {
        err('could not get Users Panel Button')
        return -1
    }
    const isDrawerHidden = isHidden(drawer)
    if (isDrawerHidden) {
        debug("unhide drawer")
        drawerBtn.click();
    }
    tryQuerySelector(nightModeButtonSelector).then(btn => {
        const btnChecked = !!btn.ariaChecked
        debug("dark mode button checked:", btnChecked)
        if (needDarkMode() != btnChecked) {
            debug("toggle dark mode")
            btn.click()
        }
        if (isDrawerHidden) {
            debug("re-hide drawer")
            drawerBtn.click()
        }
    }).catch(_ => {
        err('could not get Night Mode Button')
        throw new Error("button not found")
    })
}

window.onload = () => setTimeout(darksnoo, 300) // if done too early it doesn't work :shrugs:
