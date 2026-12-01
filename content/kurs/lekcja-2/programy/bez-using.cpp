#include <iostream>

// Bez "using namespace std;" przed cout, cin i endl piszemy std::
int main()
{
    int liczba;
    std::cout << "Podaj liczbę: ";
    std::cin >> liczba;
    std::cout << "Podwojona: " << liczba * 2 << std::endl;
    return 0;
}
