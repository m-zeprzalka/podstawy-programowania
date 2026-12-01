#include <iostream>
using namespace std;

bool czyPierwsza(int n)
{
    if (n < 2)
    {
        return false;
    }
    for (int d = 2; d * d <= n; d++)
    {
        if (n % d == 0)
        {
            return false;   // znaleziony dzielnik: od razu wiadomo
        }
    }
    return true;
}

int main()
{
    int granica;
    cout << "Do ilu szukać magicznych liczb? ";
    cin >> granica;

    for (int i = 2; i <= granica; i++)
    {
        if (czyPierwsza(i))
        {
            cout << i << " ";
        }
    }
    cout << endl;
    return 0;
}
