import Image from "next/image";
import { SocialLinks } from "./social-links";
import { SUPPORT_EMAIL } from "@/lib/marketing/support";
import { GATEWAY_LINKS, type GatewayCopy } from "@/lib/marketing/gateway";
import { TENANT_CODES, type TenantCode } from "@/lib/tenant/client-tenant";

/** `country` is the one the page's links lead to; the buttons change it, and the
 * page's language with it (/go/country). Off the landing page (the legal pages), `returnTo` is
 * that page: the product links go back to the landing page's cards and the buttons come back here. */
export function GatewayFooter({ copy, country, returnTo }: { copy: GatewayCopy; country: TenantCode; returnTo?: string }) {
  const { footer, nav } = copy;
  const products = returnTo ? "/#products" : "#products";
  const motion = (card: string) => (returnTo ? {} : { "data-pr": card, "data-go": "products" });
  return (
    <>
      <footer className="f2">
        <div className="wrap">
          <div className="fcols">
            <div className="fbrand">
              <span className="flogo">
                <Image src="/gateway/mark-dark.png" alt="" width={28} height={28} />
                ilovelawyer
              </span>
              <p>{footer.tagline}</p>
              <SocialLinks className="fsocial" />
            </div>
            <div>
              <h4>{footer.product}</h4>
              <a href={products} {...motion("0")}>{nav.people}</a>
              <a href={products} {...motion("2")}>{nav.lawyers}</a>
              <a href={GATEWAY_LINKS.demo}>{footer.demo}</a>
            </div>
            <div>
              <h4>{footer.company}</h4>
              <a href={`mailto:${SUPPORT_EMAIL}`}>{footer.contact}</a>
            </div>
            <div>
              <h4>{footer.legal}</h4>
              <a href="/terms">{footer.terms}</a>
              <a href="/privacy">{footer.privacy}</a>
              <a href="/refunds">{footer.refunds}</a>
            </div>
          </div>
          <form className="country" id="country" method="post" action="/go/country">
            {returnTo && <input type="hidden" name="returnTo" value={returnTo} />}
            <span>{footer.country}</span>
            {TENANT_CODES.map((code) => (
              <button key={code} type="submit" name="site" value={code} aria-pressed={code === country}>
                {footer.countries[code]}
              </button>
            ))}
          </form>
          <p className="fdisc">{footer.disclaimer}</p>
        </div>
        <div className="fword" aria-hidden="true">ilovelawyer</div>
      </footer>
    </>
  );
}
