import bg from "../assets/clinic-bg.jpg";
import logo from "../assets/logo.png";

export function Badge({ size = "sm" }) {
  return (
    <div className={`tile tile--${size}`} aria-hidden="true">
      <img src={logo} alt="" />
    </div>
  );
}

export default function AuthLayout({ children, gap = 24 }) {
  return (
    <main className="auth" style={{ backgroundImage: `url(${bg})` }}>
      <section className="card" style={{ gap }}>{children}</section>
    </main>
  );
}
