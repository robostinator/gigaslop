'use client';

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLogin } from "@/hooks/useLogin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function NewUserPage() {
    const { login } = useLogin();
    const router = useRouter();

    const [firstname, setFirstname] = useState('');
    const [lastname, setLastname] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    const validateForm = () => {
        const newErrors = {};

        if (!firstname.trim()) {
            newErrors.firstname = 'Укажите имя';
        } else if (firstname.trim().length < 2) {
            newErrors.firstname = 'Имя должно содержать не менее 2 символов';
        } else if (firstname.trim().length > 50) {
            newErrors.firstname = 'Имя не должно превышать 50 символов';
        }

        if (!lastname.trim()) {
            newErrors.lastname = 'Укажите фамилию';
        } else if (lastname.trim().length < 2) {
            newErrors.lastname = 'Фамилия должна содержать не менее 2 символов';
        } else if (lastname.trim().length > 50) {
            newErrors.lastname = 'Фамилия не должна превышать 50 символов';
        }

        if (!email.trim()) {
            newErrors.email = 'Укажите адрес электронной почты';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            newErrors.email = 'Некорректный адрес электронной почты';
        } else if (email.length > 255) {
            newErrors.email = 'Слишком длинный адрес электронной почты';
        }

        if (!password) {
            newErrors.password = 'Укажите пароль';
        } else if (password.length < 8) {
            newErrors.password = 'Пароль должен содержать не менее 8 символов';
        } else if (password.length > 128) {
            newErrors.password = 'Слишком длинный пароль';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!validateForm()) {
            return;
        }

        setIsSubmitting(true);

        try {
            const response = await fetch('/api/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ firstname, lastname, email, password }),
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                const message = data.message || 'Не удалось создать аккаунт';
                setErrors({ submit: message });
                return;
            }

            // Account created — sign in with the new credentials and go to the events list
            await login(data.email || email, password);
            router.push('/events');
        } catch (error) {
            setErrors({ submit: error.message || 'Произошла ошибка при регистрации' });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto p-6">
            <Card>
                <CardHeader>
                    <CardTitle className="text-3xl">{"Создать аккаунт"}</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {errors.submit && <p role="alert" className="text-red-600">{errors.submit}</p>}

                        <div className="space-y-2">
                            <Label htmlFor="firstname">{"Имя"}</Label>
                            <Input
                                type="text"
                                id="firstname"
                                value={firstname}
                                onChange={e => setFirstname(e.target.value)}
                                className={errors.firstname ? 'border-red-500' : ''}
                                placeholder="Ваше имя"
                                autoComplete="given-name"
                            />
                            {errors.firstname && <p className="text-red-500 text-sm">{errors.firstname}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="lastname">{"Фамилия"}</Label>
                            <Input
                                type="text"
                                id="lastname"
                                value={lastname}
                                onChange={e => setLastname(e.target.value)}
                                className={errors.lastname ? 'border-red-500' : ''}
                                placeholder="Ваша фамилия"
                                autoComplete="family-name"
                            />
                            {errors.lastname && <p className="text-red-500 text-sm">{errors.lastname}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="email">{"Электронная почта"}</Label>
                            <Input
                                type="email"
                                id="email"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                className={errors.email ? 'border-red-500' : ''}
                                placeholder="Электронная почта"
                                autoComplete="email"
                            />
                            {errors.email && <p className="text-red-500 text-sm">{errors.email}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="password">{"Пароль"}</Label>
                            <Input
                                type="password"
                                id="password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                className={errors.password ? 'border-red-500' : ''}
                                placeholder="Пароль (не менее 8 символов)"
                                autoComplete="new-password"
                            />
                            {errors.password && <p className="text-red-500 text-sm">{errors.password}</p>}
                        </div>

                        <Button type="submit" disabled={isSubmitting} className="w-full">
                            {"Создать аккаунт"}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}