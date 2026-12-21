'use client'

import { useEffect, useRef, useState } from 'react'
import { formatIskNumber } from '@/lib/formatIsk'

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
            onBlur={({ currentTarget }) => {
              // A valid grouped value has no run of four digits. Preserve it and any currency suffix.
              if (currentTarget.validity.valid) {
                currentTarget.value = currentTarget.value.replace(/\d{4,}/, digits => formatIskNumber(Number(digits)))
              }
            }}
            pattern={String.raw`\s*(?:[0-9]{1,12}|[0-9]{1,3}(?:[.\s][0-9]{3}){1,3})(?:\s*[Kk][Rr]\.?)?\s*`}
            title="Sláðu inn heilar krónur, t.d. 8000000 eða 8.000.000." />
        </span>
      </label>
      {showOption && (
        <label className="showroom-estimate">
          <input type="checkbox" name="includeVat" value="1" autoComplete="off" />
          <span id="home-estimate-label">Bæta áætluðum 24% VSK við auglýst verð merkt <span className="whitespace-nowrap">„+ VSK“</span></span>
        </label>
      )}
    </>
  )
}
