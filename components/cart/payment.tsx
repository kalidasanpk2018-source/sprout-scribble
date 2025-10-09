"use client"

import { useCartStore } from "@/lib/client-store"
import getStripe from "@/lib/get-stripe"
import { Elements } from "@stripe/react-stripe-js"
import { motion } from "framer-motion"
import PaymentForm from "./payment-form"
import { useTheme } from "next-themes"

const stripe = getStripe()

export default function Payment() {
  const { cart } = useCartStore()
  const { theme } = useTheme()

  const totalPrice = cart.reduce((acc, item) => {
    return acc + item.price * item.variant.quantity
  }, 0)

  if (totalPrice <= 0) {
    return (
      <div className="max-w-2xl mx-auto p-8 text-center">
        <p className="text-destructive">Invalid cart total. Please check your cart.</p>
      </div>
    )
  }

  return (
    <motion.div className="max-w-2xl mx-auto">
      <Elements
        stripe={stripe}
        options={{
          mode: "payment",
          currency: "usd",
          amount: totalPrice * 100,
          appearance: { theme: theme === "dark" ? "night" : "flat" },
        }}
      >
        <PaymentForm totalPrice={totalPrice} />
      </Elements>
    </motion.div>
  )
}
