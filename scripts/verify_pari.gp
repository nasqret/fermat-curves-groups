\\ Independent cross-check of FACTS.md with PARI/GP: a separate code base from src/fermatgroups.
\\ Run:  gp -q scripts/verify_pari.gp   (PARI/GP >= 2.15)
\\ Prints one line per claim, then ALL OK (18/18). Exit status 1 if any claim fails or any line errors:
\\ every loop is an expression whose value is checked, so a line that errors leaves its check failing.
default(parisize, "256M");
good = 0;
check(name, ok) = print(if (ok, "ok    ", "FAIL  "), name); ok == 1;
mm(E) = my(M = ellminimalmodel(E)); [M.a1, M.a2, M.a3, M.a4, M.a6];
cubic(p) = ellinit([0, 0, 0, 0, -432], p);

\\ ---------- k = 3 over Q ----------
J = ellinit(ellfromeqn(x^3 + y^3 - 1));
W = ellinit([0, 0, 0, 0, -432]);
good += check("x^3 + y^3 = 1 has the same minimal model as y^2 = x^3 - 432, j = 0", mm(J) == mm(W) && W.j == 0);
good += check("E(Q) = Z/3, rank 0 (Euler's case n = 3)", elltors(W)[1] == 3 && ellrank(W)[2] == 0);

\\ ---------- k = 3 over F_p: Gauss's count ----------
gaussA(p) =
{
  for (a = -sqrtint(4*p), sqrtint(4*p),
    my(r = 4*p - a^2);
    if (a % 3 == 1 && r % 27 == 0 && issquare(r / 27), return (a)));
  error("no A for ", p);
}
cubicbad = vecsum([ellcard(cubic(p)) != p + 1 + if (p % 3 == 2, 0, gaussA(p)) | p <- primes([5, 1000])]);
good += check("#E = p + 1 for p = 2 (mod 3), p + 1 + A with 4p = A^2 + 27B^2, A = 1 (mod 3) otherwise; p < 1000", cubicbad == 0);
ninebad = vecsum([ellcard(cubic(p)) % 9 != 0 | p <- primes([5, 1000]), p % 3 == 1]);
good += check("9 | #E for every p = 1 (mod 3) below 1000", ninebad == 0);
tbl = [7, 9; 13, 9; 19, 27; 31, 36; 37, 27; 43, 36; 61, 63; 67, 63; 73, 81];
good += check("small table of FACTS.md", vector(#tbl~, i, ellcard(cubic(tbl[i, 1]))) == tbl[, 2]~);

\\ the real picture used in the animation: the line through P and Q meets the cubic again at R
P = [-0.15, 1.0011]; Q = [0.95, 0.5225]; m = (Q[2] - P[2]) / (Q[1] - P[1]); c = P[2] - m * P[1];
g = x^3 + (m * x + c)^3 - 1; Rx = -polcoef(g, 2) / polcoef(g, 3) - P[1] - Q[1];
good += check("animation: third point R = (-1.3793, 1.5360), P + Q = (1.5360, -1.3793)", abs(Rx + 1.3793) < 2e-3 && abs(m * Rx + c - 1.5360) < 2e-3);

\\ ---------- k = 2 ----------
sqcount(p) = my(v = vector(p)); for (t = 0, p - 1, v[t^2 % p + 1] += 1); sum(u = 0, p - 1, v[(1 - u^2) % p + 1]);
circbad = vecsum([sqcount(p) != p - kronecker(-1, p) | p <- primes([3, 1000])]);
good += check("circle: #{x^2 + y^2 = 1} = p - (-1|p) for p < 1000", circbad == 0);

\\ ---------- k = 4: the Jacobian splits ----------
E1 = ellinit(ellfromeqn(y^2 - (1 - x^4)));
E3 = ellinit(ellfromeqn(y^2 - (2*x - 2*x^3)));
quartic(p) =
{
  my(v = vector(p));
  for (t = 0, p - 1, v[t^4 % p + 1] += 1);
  sum(u = 0, p - 1, v[(1 - u^4) % p + 1]) + v[(-1) % p + 1];   \\ affine points + points at infinity
}
qbad = vecsum([quartic(p) != p + 1 - (2 * ellap(E1, p) + ellap(E3, p)) | p <- primes([5, 1000])]);
good += check("Fermat quartic: #C(F_p) = p + 1 - (2 a1 + a3), E1: w^2 = 1 - x^4, E3: w^2 = 2m - 2m^3, all p < 1000", qbad == 0);
good += check("E1 and E3 both have j = 1728", E1.j == 1728 && E3.j == 1728);
good += check("over F_13 the line x = 0 meets x^4 + y^4 = 1 in y = 1, 5, 8, 12", select(s -> s^4 % 13 == 1, [0..12]) == [1, 5, 8, 12]);

\\ ---------- secp256k1 ----------
p = 2^256 - 2^32 - 977;
n = ellcard(ellinit([0, 0, 0, 0, 7], p));
t = p + 1 - n;
F = ellcard(cubic(p));
good += check("secp256k1: n prime, trace t = 432420386565659656852420866390673177327", isprime(n) && t == 432420386565659656852420866390673177327);
good += check("Fermat cubic over the secp256k1 field: #E = p + 1 + t, the quadratic twist", F == p + 1 + t);
z = Mod(-432, p) / 7;
good += check("-432/7 is a cube but not a square mod p", z^((p - 1) / 3) == 1 && z^((p - 1) / 2) != 1);
f = factor(F);
{good += check("#Fermat = 3^2 * 13^2 * 3319 * 22639 * q220 with q220 a 220-bit prime",
  f[, 1]~ == [3, 13, 3319, 22639, f[5, 1]] && f[, 2]~ == [2, 2, 1, 1, 1] && #binary(f[5, 1]) == 220 && isprime(f[5, 1]));}

\\ ---------- Fermat-255 ----------
q = 2^255 + 1625;
N = ellcard(cubic(q));
r = N / 9;
{good += check("Fermat-255: p = 2^255 + 1625 prime, p = 1 (mod 3), #E = 9q, q the 252-bit prime of FACTS.md",
  isprime(q) && q % 3 == 1 && N % 9 == 0 && isprime(r) && #binary(r) == 252
  && r == 6432893846517566412420610278260439325136572317133735117385325040389922654141);}
embdeg(q, r, K) = my(w = Mod(1, r)); for (k = 1, K, w *= q; if (w == 1, return (k))); 0;
good += check("Fermat-255: not anomalous, embedding degree > 1000", N != q && embdeg(q, r, 1000) == 0);
first = 0; forprime (s = 2^255, q, if (s % 3 == 1 && isprime(ellcard(cubic(s)) / 9), first = s; break));
good += check("2^255 + 1625 is the smallest prime > 2^255 with p = 1 (mod 3) and #E/9 prime", first == q);

{tw = factor(2*q + 2 - N, 10^7);
good += check("Fermat-255: twist order = 7 * 13 * 103 * 229 * c, each prime once, c composite of 234 bits with no prime factor below 10^7 (twist security not established)",
  #tw~ == 5 && vecextract(tw[, 1]~, "1..4") == [7, 13, 103, 229] && tw[, 2]~ == [1, 1, 1, 1, 1] && #binary(tw[5, 1]) == 234 && !isprime(tw[5, 1]));}

print(if (good == 18, "ALL OK (18/18)", Str("FAILED: ", good, "/18 checks passed")));
quit(good != 18);
