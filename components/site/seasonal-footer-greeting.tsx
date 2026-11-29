import { siteContact } from "@/lib/site-data";

/**
 * The season's greeting in the footer call to action's empty right side (wide
 * screens only): a lit wreath and a foil script line that follows the time
 * arc (advent, Christmas Eve/Day, the New Year week). A greeting only: no
 * hours, offers or claims. Hidden by CSS unless <html data-rda-season> is set;
 * only the current phase's line is displayed (and read out).
 */
export function SeasonalFooterGreeting() {
  return (
    <div className="rda-seasonal-greeting" data-rda-seasonal="greeting">
      <span aria-hidden="true" className="rda-seasonal-wreath" />
      <p className="rda-seasonal-greeting-text">
        <span className="rda-greeting-line" data-rda-greeting="advent">
          Happy holidays
        </span>
        <span className="rda-greeting-line" data-rda-greeting="eve">
          Merry Christmas
        </span>
        <span className="rda-greeting-line" data-rda-greeting="newyear">
          Happy New Year
        </span>
        <span className="rda-greeting-from">from all of us at {siteContact.school}</span>
      </p>
    </div>
  );
}
