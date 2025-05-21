import { Instagram, Twitter, Facebook, YouTube } from "@mui/icons-material";
import React from "react";
import "../../layout/styles/Footer.css";
export const Footer: React.FC = () => {
  return (
    <div className="footer">
      <p className="footer-text">123 Library Street, Kaduna Nigeria</p>
      <p className="footer-text">Retrun Policy</p>
      <p className="footer-text">Late Fees</p>
      <p className="footer-text">Library Card Conditions</p>
      <div className="footer-social-cluster">
        <p className="footer-social-text">Socials</p>
        <YouTube className="footer-social" />
        <Twitter className="footer-social" />
        <Facebook className="footer-social" />
        <Instagram className="footer-social" />
      </div>
    </div>
  );
};
