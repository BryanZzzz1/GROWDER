"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/src/lib/supabase";
import { useValidacionRegistro } from "./components/useValidacionRegistro";
import { MensajeErrorCampo } from "./components/MensajeErrorCampo";

function RegistroForm() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [telefono, setTelefono] = useState("");
    const [fechaNacimiento, setFechaNacimiento] = useState("");
    const [cargando, setCargando] = useState(false);
    const { errores, validarDisponibilidad, detectarCorreoDuplicado, limpiarError } = useValidacionRegistro();

    const router = useRouter();
    const searchParams = useSearchParams();
    const redirect = searchParams.get("redirect") || "/";

    const handleRegistro = async (e: React.FormEvent) => {
        e.preventDefault();
        setCargando(true);

        if (!(await validarDisponibilidad(email, telefono))) {
            setCargando(false);
            return;
        }

        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    telefono,
                    fecha_nacimiento: fechaNacimiento,
                },
            },
        });

        setCargando(false);

        if (detectarCorreoDuplicado({ data, error })) return;

        if (error) {
            alert(error.message);
            return;
        }

        // Si la confirmación de email no es requerida y ya hay sesión, redirigir
        if (data.session) {
            router.push(redirect);
            router.refresh();
            return;
        }

        alert(
            "Registro realizado correctamente. Si tu cuenta requiere confirmación, revisa tu correo antes de continuar."
        );

        router.push(
            redirect !== "/"
                ? `/login?redirect=${encodeURIComponent(redirect)}`
                : "/login"
        );
    };

    return (
        <main className="min-h-screen bg-[#f8f3e9] flex items-center justify-center px-5 py-10">
            <div className="w-full max-w-md bg-white rounded-[2rem] shadow-xl border border-stone-200 p-8">
                <div className="text-center mb-8">
                    <Link href="/" className="inline-flex flex-col items-center">
                        <img
                            src="/logocircular.png"
                            alt="SuMateCL"
                            className="w-20 h-20 object-contain mb-3"
                        />

                        <h1 className="text-3xl font-bold text-[#2d2a23]">
                            Crear cuenta
                        </h1>

                        <p className="mt-2 text-sm text-stone-500">
                            {redirect.includes("confirmacion-pago")
                                ? "Crea una cuenta para confirmar tu pedido"
                                : "Regístrate para comenzar en SuMateCL"}
                        </p>
                    </Link>
                </div>

                {redirect.includes("confirmacion-pago") && (
                    <div className="mb-5 p-3.5 bg-amber-50 rounded-2xl border border-amber-200 text-xs text-amber-800 flex items-center gap-2.5">
                        <svg className="w-4 h-4 text-amber-700 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                        <span>Crea tu cuenta para gestionar el despacho y confirmar el pago de tu pedido.</span>
                    </div>
                )}

                <form onSubmit={handleRegistro} className="space-y-5">
                    <div>
                        <label className="block text-sm font-semibold text-stone-700 mb-2">
                            Correo electrónico
                        </label>

                        <input
                            type="email"
                            placeholder="correo@ejemplo.com"
                            value={email}
                            onChange={(e) => {
                                setEmail(e.target.value);
                                limpiarError("correo");
                            }}
                            required
                            aria-invalid={!!errores.correo}
                            aria-describedby={errores.correo ? "error-correo" : undefined}
                            className={`w-full rounded-xl border px-4 py-3 outline-none transition ${errores.correo ? 'border-red-500 focus:border-red-600' : 'border-stone-300 focus:border-[#8C7762]'}`}
                        />
                        <MensajeErrorCampo id="error-correo" mensaje={errores.correo} />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-stone-700 mb-2">
                            Contraseña
                        </label>

                        <input
                            type="password"
                            placeholder="Crea una contraseña"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            minLength={6}
                            className="w-full rounded-xl border border-stone-300 px-4 py-3 outline-none focus:border-[#8C7762] transition"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-stone-700 mb-2">
                            Teléfono
                        </label>

                        <input
                            type="tel"
                            placeholder="912345678"
                            value={telefono}
                            onChange={(e) => {
                                const valor = e.target.value.replace(/\D/g, "").slice(0, 9);
                                setTelefono(valor);
                                limpiarError("telefono");
                            }}
                            maxLength={9}
                            pattern="9[0-9]{8}"
                            aria-invalid={!!errores.telefono}
                            aria-describedby={errores.telefono ? "error-telefono" : undefined}
                            className={`w-full rounded-xl border px-4 py-3 outline-none transition ${errores.telefono ? 'border-red-500 focus:border-red-600' : 'border-stone-300 focus:border-[#8C7762]'}`}
                        />
                        <MensajeErrorCampo id="error-telefono" mensaje={errores.telefono} />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-stone-700 mb-2">
                            Fecha de nacimiento
                        </label>

                        <input
                            type="date"
                            value={fechaNacimiento}
                            onChange={(e) => setFechaNacimiento(e.target.value)}
                            max={new Date().toISOString().split("T")[0]}
                            className="w-full rounded-xl border border-stone-300 px-4 py-3 outline-none focus:border-[#8C7762] transition"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={cargando}
                        className="w-full bg-[#8C7762] hover:bg-[#725F4C] disabled:opacity-60 text-white font-bold py-3 rounded-full transition cursor-pointer"
                    >
                        {cargando ? "Registrando..." : "Crear cuenta"}
                    </button>
                </form>

                <p className="mt-6 text-center text-sm text-stone-600">
                    ¿Ya tienes una cuenta?{" "}
                    <Link
                        href={
                            redirect !== "/"
                                ? `/login?redirect=${encodeURIComponent(redirect)}`
                                : "/login"
                        }
                        className="font-bold text-[#a75632] hover:underline"
                    >
                        Inicia sesión
                    </Link>
                </p>

                <div className="mt-6 text-center">
                    <Link
                        href="/"
                        className="text-sm font-semibold text-[#314235] hover:underline"
                    >
                        ← Volver al inicio
                    </Link>
                </div>
            </div>
        </main>
    );
}

export default function RegistroPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-[#f8f3e9] flex items-center justify-center">
                    <p className="text-stone-600 font-semibold text-sm">Cargando...</p>
                </div>
            }
        >
            <RegistroForm />
        </Suspense>
    );
}