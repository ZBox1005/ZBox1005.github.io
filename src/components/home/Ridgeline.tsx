/* The same horizon appears on the masthead and the landscape. */
export function SummitMark() {
    return (
        <svg width="46" height="32" viewBox="0 0 46 32" fill="none" aria-hidden="true">
            <circle cx="32" cy="9" r="6.5" fill="#e78b50" />
            <path d="M1 27 17.5 5 27 17.5 32 13l13 14H1Z" fill="currentColor" />
            <path d="m6 24 11.6-15 7.3 10-7.3-5.4-1.4 5-1.9-1.3L6 24Zm10.3 3 15.6-12L40 24l-8.4-5-3.5 5.6.3-3L21 27Z" fill="var(--background)" />
        </svg>
    );
}

/** Fine, receding contour lines follow each ridge. Only the source paths vary. */
export default function Ridgeline() {
    return (
        <div aria-hidden="true" className="ridgeline">
            <svg viewBox="0 0 920 540" preserveAspectRatio="none" width="100%" height="100%">
                <defs>
                    <linearGradient id="ridge-mist" x2="0" y2="1">
                        <stop stopColor="currentColor" stopOpacity=".45" />
                        <stop offset="1" stopColor="currentColor" stopOpacity=".01" />
                    </linearGradient>
                    <path id="far" d="M0 443 82 419 110 408 135 411 186 385 208 388 268 359 288 359 327 331 337 331 348 322 367 334 398 316 409 318 452 280 471 276 501 297 524 284 558 295 583 269 613 266 652 229 664 235 690 219 719 217 753 186 763 189 784 169 806 186 819 187 837 211 848 212 870 231 882 222 921 239V580H0Z" />
                    <path id="mid" d="M0 477 95 437 131 444 156 437 Q211 405 238 411 L268 399 304 403 351 396 423 354 467 359 491 343 512 352 546 326 574 330 618 309 675 305 726 271 742 275 780 255 798 253 826 228 836 232 861 208 883 202 921 171V580H0Z" />
                    <path id="near" d="M0 507 67 491 109 493 147 479 190 480Q228 461 264 466L300 451 334 447 383 425 411 422 476 398 520 397 567 367 613 365 655 361 683 342 701 343 755 325 799 322 844 300 862 301 892 287 921 282V580H0Z" />
                    <path id="fore" d="M0 557 143 533 218 509 247 512 318 488 380 502 438 478 480 479 514 466 591 469 661 433 692 429 711 412 729 414 754 397 774 399 815 376 838 372 853 359 863 361 895 344 921 343V580H0Z" />
                    <path id="swift" d="M0 0Q7 -2 12 4Q18 -3 28 -3Q18 -1 12 7Q8 2 0 0Z" />
                    <filter id="rough" x="-5%" y="-5%" width="110%" height="110%">
                        <feTurbulence baseFrequency=".06 .14" numOctaves="3" type="fractalNoise" seed="21" result="noise" />
                        <feDisplacementMap in="SourceGraphic" in2="noise" scale="11" xChannelSelector="R" yChannelSelector="G" />
                    </filter>
                </defs>
                <g filter="url(#rough)">
                    {['far', 'mid', 'near', 'fore'].map((id, i) => (
                        <g key={id} opacity={0.38 + i * 0.12}>
                            <use href={'#' + id} fill="var(--sky)" />
                            <use href={'#' + id} fill="url(#ridge-mist)" />
                            <g fill="none" stroke="currentColor" strokeWidth=".8">
                                {Array.from({ length: 22 }, (_, j) => (
                                    <use key={j} href={'#' + id} x={j * -1.5} y={j * (3.5 + j * 0.075)}
                                        opacity={j === 0 ? 0.9 : (22 - j) / 52} />
                                ))}
                            </g>
                        </g>
                    ))}
                </g>
            </svg>
            <svg className="sky-birds" viewBox="0 0 105 75" fill="currentColor">
                <use href="#swift" transform="translate(2 42) rotate(-9)" />
                <use href="#swift" transform="translate(39 14) scale(.83) rotate(9)" />
                <use href="#swift" transform="translate(64 38) scale(.55) rotate(-12)" />
            </svg>
        </div>
    );
}
