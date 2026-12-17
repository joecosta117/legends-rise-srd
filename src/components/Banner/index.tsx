import bannerMobile from "../../assets/banner-mobile.webp";
import bannerDesktop from "../../assets/banner-desktop.webp";
import "./index.scss";

function Banner() {
  return (
    <div className="banner">
      <picture>
        <source
          media="(min-width: 768px)"
          srcSet={bannerDesktop}
          width={1440}
          height={400}
        />
        <img
          className="banner__image"
          src={bannerMobile}
          width={851}
          height={400}
          alt="banner"
        />
      </picture>
    </div>
  );
}

export default Banner;
