"use client"

import { useState } from "react"
import Link from "next/link"
import { AuthLayout } from "@/components/AuthLayout"
import { useDemoAuth } from "@/lib/demo-auth"
import { ArrowRight, Sparkles } from "lucide-react"

export default function SignUpPage() {
  const { signInDemo } = useDemoAuth()
  const [storeName, setStoreName] = useState("Casa Noma")
  const [email, setEmail] = useState("gerente@casanoma.com.br")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    signInDemo("/dashboard")
  }

  return (
    <AuthLayout variant="sign-up">
      <div className="flex flex-col gap-5 w-full mt-2 relative">
        <div className="w-full bg-[#FCFBFA] dark:bg-[#1B241E] shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.35)] rounded-[16px] p-5 sm:p-8 border border-[#2B5C60]/30 dark:border-[#2A382E]">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-[#2B5C60]/10 dark:bg-[#FF7D4F]/15 px-3 py-1 text-xs font-semibold text-[#2B5C60] dark:text-[#FF7D4F]">
            <Sparkles className="h-3.5 w-3.5" />
            Modo Portfólio — Criação Instantânea
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-[#5E6C60] dark:text-[#9CA79E] font-medium text-[13px]">
                Nome do estabelecimento
              </label>
              <input
                type="text"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                className="bg-white dark:bg-[#131A15] border border-[#E5E2D9] dark:border-[#2A382E] focus:border-[#2B5C60] dark:focus:border-[#FF7D4F] focus:outline-none text-[#333] dark:text-[#F2EFE9] h-[44px] text-sm rounded-[8px] px-3"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[#5E6C60] dark:text-[#9CA79E] font-medium text-[13px]">
                E-mail comercial
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-white dark:bg-[#131A15] border border-[#E5E2D9] dark:border-[#2A382E] focus:border-[#2B5C60] dark:focus:border-[#FF7D4F] focus:outline-none text-[#333] dark:text-[#F2EFE9] h-[44px] text-sm rounded-[8px] px-3"
              />
            </div>

            <button
              type="submit"
              className="mt-2 bg-[#2B5C60] hover:bg-[#377378] dark:bg-[#E76F41] dark:hover:bg-[#FF7D4F] text-white dark:text-[#131A15] text-[15px] font-semibold tracking-wide h-[48px] rounded-[8px] transition-all shadow-sm flex justify-center items-center gap-2 cursor-pointer"
            >
              Criar Loja Demo e Acessar Painel
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>

        <div className="w-full flex flex-col items-center justify-center text-center mx-auto mt-1 gap-4">
          <div className="text-[14px] text-[#555] dark:text-[#9CA79E]">
            Já tem uma conta?{" "}
            <Link
              href="/sign-in"
              className="text-[#B4482D] dark:text-[#FF7D4F] font-medium hover:underline underline-offset-4 decoration-1 inline-flex items-center min-h-9 py-1"
            >
              Fazer login
            </Link>
          </div>
        </div>
      </div>
    </AuthLayout>
  )
}
