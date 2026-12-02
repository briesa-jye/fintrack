import Link from "next/link";
import { SignUp } from "./ui";
import HeroDemo from "./HeroDemo";

export default function Hero() {
  return (
    <section className="hero on-dark">
      <div className="hero-bg"><div className="hero-orb" /></div>
      <div className="wrap hero-in">
        <h1>Know your worth. Then grow it.</h1>
        <p className="lead">Fintrack brings your shares, property, super, cash, crypto and debts into one place, shows what you’re really worth and helps you plan what comes next.</p>
        <div className="hero-ctas">
          <SignUp size="lg" />
          <Link href="/#how" className="btn btn-lg btn-ghost-light">See how it works</Link>
        </div>
      </div>
      <HeroDemo />
    </section>
  );
}
