#include <iostream>
using namespace std;

int main()
{
    int mana = 0;
    do
    {
        cout << "Rzucasz zaklęcie!" << endl;
        mana -= 10;
    } while (mana > 0);

    cout << "Mana: " << mana << endl;
    return 0;
}
