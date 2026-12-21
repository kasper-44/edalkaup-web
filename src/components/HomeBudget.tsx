'use client'

import { useEffect, useRef, useState } from 'react'

/** Keep the same advertised-price default as the inventory. A cleared budget
 * unmounts the optional checkbox so a later search cannot inherit it. */
export default function HomeBudget({ offerEstimate }: { offerEstimate: boolean }) {
  const price = useRef<HTMLInputElement>(null)
  const [hasBudget, setHasBudget] = useState(false)
  const showOption = offerEstimate && hasBudget

  useEffect(() => {
    // A shopper can type before hydration or return to a restored native form.
    const read = () => setHasBudget(Boolean(price.current?.value.trim()))
    read()
    window.addEventListener('pageshow', read)
    return () => window.removeEventListener('pageshow', read)
  }, [])

  return (
    <>
      <label htmlFor="home-max-price">
        Hámarksverð (kr.)
        <span className="showroom-control">
          <input ref={price} id="home-max-price" name="maxPrice" type="text" inputMode="numeric" enterKeyHint="search" autoComplete="off"
            aria-describedby={showOption ? 'home-estimate-label' : 'home-price-hint'} placeholder="T.d. 8.000.000"
            onChange={event => setHasBudget(Boolean(event.currentTarget.value.trim()))}
            pattern={String.raw`\s*(?:[0-9]{1,12}|[0-9]{1,3}(?:[.\s][0-9]{3}){1,3})(?:\s*[Kk][Rr]\.?)?\s*`}
            title="Sláðu inn heilar krónur, t.d. 8000000 eða 8.000.000." />
        </span>
      </label>
      {showOption && (
        <label className="showroom-estimate">
          <input type="checkbox" name="includeVat" value="1" autoComplete="off" />
          <span id="home-estimate-label">Nota áætlað verð með 24% VSK fyrir bíla merkta <span className="whitespace-nowrap">„+ VSK“</span></span>
        </label>
      )}
    </>
  )
}
