// Public exports for version 1 of the downloadable game format. Keep the names
// stable across shell builds so later games share this app's Preact and language.
export { Fragment, h, createElement, createContext, cloneElement, toChildArray } from 'preact'
export { jsx, jsxs } from 'preact/jsx-runtime'
export { useCallback, useContext, useEffect, useId, useLayoutEffect, useMemo, useReducer, useRef, useState } from 'preact/hooks'
export { useCopy, Language } from '../src/Language'
export { Cat, Mango } from '../src/Art'
export { Icon } from '../src/Sketch'
